import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("open"), packageVersionId: z.string().uuid() }),
  z.object({ action: z.literal("activity"), packageVersionId: z.string().uuid(), eventType: z.enum(["question.viewed","answer.submitted"]) }),
  z.object({
    action: z.literal("decide"),
    packageVersionId: z.string().uuid(),
    decision: z.enum(["pass", "needs_revision"]),
    comment: z.string().trim().max(4000).optional(),
    findings: z.array(z.record(z.string(), z.unknown())).max(100).default([]),
  }),
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  return withActor(actor, async (client) => {
    const reviewer = await client.query(
      `SELECT trial_role FROM cadas.package_trial_reviewers
        WHERE user_id=$1 AND enabled=true`,
      [actor.appUserId],
    );
    if (!reviewer.rowCount) return res.status(403).json({ error: "trial_reviewer_required" });
    const trialRole = reviewer.rows[0].trial_role as "trial_teacher" | "trial_student";
    if ((trialRole === "trial_teacher" && actor.role !== "teacher") ||
        (trialRole === "trial_student" && actor.role !== "student")) {
      return res.status(403).json({ error: "trial_role_account_mismatch" });
    }

    if (req.method === "GET") {
      const result = await client.query(
        `SELECT lp.package_code, lp.title, pv.id AS package_version_id,
                pv.version, pv.package_type, pv.publication_status,
                pv.content_uri, pv.content_sha256, pv.automated_audit_status,
                pv.automated_audit_evidence, pv.trial_safety_status,
                pv.trial_available_at,
                (SELECT count(DISTINCT d.reviewer_user_id)::int FROM cadas.package_trial_decisions d WHERE d.package_version_id=pv.id AND lower(d.artifact_sha256)=lower(pv.content_sha256) AND d.decision='pass' AND d.trial_role='trial_teacher') AS teacher_pass_count,
                (SELECT count(DISTINCT d.reviewer_user_id)::int FROM cadas.package_trial_decisions d WHERE d.package_version_id=pv.id AND lower(d.artifact_sha256)=lower(pv.content_sha256) AND d.decision='pass' AND d.trial_role='trial_student') AS student_pass_count,
                EXISTS (SELECT 1 FROM cadas.package_trial_access a
                         WHERE a.package_version_id=pv.id
                           AND a.reviewer_user_id=$1
                           AND lower(a.artifact_sha256)=lower(pv.content_sha256)) AS opened_by_me,
                EXISTS (SELECT 1 FROM cadas.package_trial_decisions d
                         WHERE d.package_version_id=pv.id
                           AND d.reviewer_user_id=$1
                           AND lower(d.artifact_sha256)=lower(pv.content_sha256)) AS decided_by_me
           FROM cadas.package_versions pv
           JOIN cadas.learning_packages lp ON lp.id=pv.package_id
          WHERE pv.publication_status='trial_available'
          ORDER BY pv.trial_available_at DESC NULLS LAST, lp.title`,
        [actor.appUserId],
      );
      return res.status(200).json({ trialRole, candidates: result.rows });
    }

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
    const candidate = await client.query(
      `SELECT id, publication_status, content_uri, content_sha256, trial_safety_status
         FROM cadas.package_versions WHERE id=$1 FOR UPDATE`,
      [parsed.data.packageVersionId],
    );
    if (!candidate.rowCount || candidate.rows[0].publication_status !== "trial_available") {
      return res.status(404).json({ error: "trial_candidate_not_found" });
    }
    const row = candidate.rows[0];
    const hash = String(row.content_sha256 ?? "").toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(hash)) return res.status(409).json({ error: "candidate_hash_invalid" });

    if (parsed.data.action === "activity") {
      const result = await client.query(
        `UPDATE cadas.package_trial_access
            SET question_viewed_count = question_viewed_count + CASE WHEN $4='question.viewed' THEN 1 ELSE 0 END,
                answer_submission_count = answer_submission_count + CASE WHEN $4='answer.submitted' THEN 1 ELSE 0 END,
                tried_at = now(), last_seen_at = now()
          WHERE package_version_id=$1 AND reviewer_user_id=$2 AND artifact_sha256=$3
          RETURNING question_viewed_count,answer_submission_count`,
        [row.id, actor.appUserId, hash, parsed.data.eventType],
      );
      if (!result.rowCount) return res.status(409).json({ error: "must_open_candidate_before_activity" });
      return res.status(200).json({ activity: result.rows[0] });
    }

    if (parsed.data.action === "open") {
      if (row.trial_safety_status !== "safe") {
        return res.status(423).json({ error: "trial_execution_blocked_by_safety_gate" });
      }
      await client.query(
        `INSERT INTO cadas.package_trial_access
           (package_version_id,reviewer_user_id,artifact_sha256)
         VALUES($1,$2,$3)
         ON CONFLICT (package_version_id,reviewer_user_id,artifact_sha256)
         DO UPDATE SET last_seen_at=now(), open_count=cadas.package_trial_access.open_count+1`,
        [row.id, actor.appUserId, hash],
      );
      return res.status(200).json({ contentUri: row.content_uri, artifactSha256: hash });
    }

    if (row.trial_safety_status !== "safe") {
      return res.status(423).json({ error: "trial_execution_blocked_by_safety_gate" });
    }
    const access = await client.query(
      `SELECT 1 FROM cadas.package_trial_access
        WHERE package_version_id=$1 AND reviewer_user_id=$2 AND artifact_sha256=$3`,
      [row.id, actor.appUserId, hash],
    );
    const activity = await client.query(
      `SELECT question_viewed_count,answer_submission_count
         FROM cadas.package_trial_access
        WHERE package_version_id=$1 AND reviewer_user_id=$2 AND artifact_sha256=$3`,
      [row.id, actor.appUserId, hash],
    );
    if (!activity.rowCount) return res.status(409).json({ error: "must_open_candidate_before_decision" });
    if (Number(activity.rows[0].question_viewed_count) < 1 || Number(activity.rows[0].answer_submission_count) < 1) {
      return res.status(409).json({ error: "trial_requires_question_view_and_answer_submission" });
    }

    try {
      await client.query(
        `INSERT INTO cadas.package_trial_decisions
           (package_version_id,reviewer_user_id,trial_role,artifact_sha256,decision,findings,comment)
         VALUES($1,$2,$3,$4,$5,$6::jsonb,$7)`,
        [row.id, actor.appUserId, trialRole, hash, parsed.data.decision,
         JSON.stringify(parsed.data.findings), parsed.data.comment ?? null],
      );
    } catch (error) {
      if (error instanceof Error && /unique/i.test(error.message)) {
        return res.status(409).json({ error: "decision_already_recorded_for_this_hash" });
      }
      throw error;
    }

    if (parsed.data.decision === "needs_revision") {
      await client.query(
        `UPDATE cadas.package_versions SET publication_status='draft'
          WHERE id=$1 AND publication_status='trial_available'`,
        [row.id],
      );
      return res.status(200).json({ status: "needs_revision", teacherPassCount: 0, studentPassCount: 0 });
    }

    const quorum = await client.query(
      `SELECT count(DISTINCT reviewer_user_id) FILTER (WHERE trial_role='trial_teacher' AND decision='pass')::int AS teacher_pass_count,
              count(DISTINCT reviewer_user_id) FILTER (WHERE trial_role='trial_student' AND decision='pass')::int AS student_pass_count,
              count(*) FILTER (WHERE decision='needs_revision')::int AS revision_count
         FROM cadas.package_trial_decisions WHERE package_version_id=$1 AND lower(artifact_sha256)=lower($2)`,
      [row.id, hash],
    );
    const counts = quorum.rows[0];
    const ready = Number(counts.teacher_pass_count) >= 2 &&
      Number(counts.student_pass_count) >= 2 &&
      Number(counts.revision_count) === 0;
    if (ready) {
      await client.query(
        `UPDATE cadas.package_versions
            SET publication_status='published', published_at=now()
          WHERE id=$1 AND publication_status='trial_available' AND lower(content_sha256)=lower($2)`,
        [row.id, hash],
      );
    }
    return res.status(200).json({
      status: ready ? "published" : "trial_in_progress",
      teacherPassCount: Number(counts.teacher_pass_count),
      studentPassCount: Number(counts.student_pass_count),
    });
  });
}
