import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  submissionId: z.string().uuid(),
  decision: z.enum(["confirmed", "corrected", "needs_follow_up"]),
  correctedScore: z.number().min(0).max(100).nullable().optional(),
  notes: z.string().trim().max(4000).nullable().optional(),
}).refine((v) => v.decision !== "corrected" || v.correctedScore !== undefined && v.correctedScore !== null, {
  message: "correctedScore is required when decision is corrected",
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    if (!["super_admin", "admin", "academic", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    return withActor(actor, async (client) => {
      const result = actor.role === "teacher"
        ? await client.query(
            `SELECT tr.*, s.question_id, s.response, s.submitted_at, st.student_code,
                    au.display_name AS student_name
               FROM cadas.teacher_reviews tr
               JOIN cadas.answer_submissions s ON s.id=tr.submission_id
               JOIN cadas.student_profiles st ON st.user_id=s.student_user_id
               JOIN cadas.app_users au ON au.id=st.user_id
               JOIN cadas.learning_sessions ls ON ls.id=s.session_id
               JOIN cadas.assignments a ON a.id=ls.assignment_id
               JOIN cadas.class_teachers ct ON ct.class_id=a.class_id
              WHERE tr.teacher_user_id=$1
              ORDER BY tr.created_at DESC LIMIT 200`,
            [actor.appUserId],
          )
        : await client.query(
            `SELECT tr.*, s.question_id, s.response, s.submitted_at, st.student_code,
                    au.display_name AS student_name
               FROM cadas.teacher_reviews tr
               JOIN cadas.answer_submissions s ON s.id=tr.submission_id
               JOIN cadas.student_profiles st ON st.user_id=s.student_user_id
               JOIN cadas.app_users au ON au.id=st.user_id
              ORDER BY tr.created_at DESC LIMIT 200`,
            [],
          );
      return res.status(200).json({ reviews: result.rows });
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  if (actor.role !== "teacher") return res.status(403).json({ error: "teacher_only" });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });

  try {
    return await withActor(actor, async (client) => {
      const access = await client.query(
        `SELECT s.id, s.session_id
           FROM cadas.answer_submissions s
           JOIN cadas.learning_sessions ls ON ls.id=s.session_id
           JOIN cadas.assignments a ON a.id=ls.assignment_id
          WHERE s.id=$1
            AND EXISTS (SELECT 1 FROM cadas.class_teachers ct
                         WHERE ct.class_id=a.class_id AND ct.teacher_user_id=$2)
          FOR UPDATE OF s`,
        [parsed.data.submissionId, actor.appUserId],
      );
      if (!access.rowCount) return res.status(404).json({ error: "submission_not_found_or_forbidden" });

      const prior = await client.query(
        `SELECT id,decision,corrected_score FROM cadas.teacher_reviews
          WHERE submission_id=$1 AND teacher_user_id=$2 FOR UPDATE`,
        [parsed.data.submissionId,actor.appUserId],
      );
      const result = prior.rowCount
        ? await client.query(
            `UPDATE cadas.teacher_reviews
                SET decision=$2,corrected_score=$3,notes=$4,created_at=now()
              WHERE id=$1 RETURNING *`,
            [prior.rows[0].id,parsed.data.decision,parsed.data.correctedScore ?? null,parsed.data.notes ?? null],
          )
        : await client.query(
            `INSERT INTO cadas.teacher_reviews
               (submission_id, teacher_user_id, decision, corrected_score, notes)
             VALUES ($1,$2,$3,$4,$5) RETURNING *`,
            [parsed.data.submissionId, actor.appUserId, parsed.data.decision,
             parsed.data.correctedScore ?? null, parsed.data.notes ?? null],
          );

      if (parsed.data.decision === "needs_follow_up") {
        await client.query(
          "UPDATE cadas.learning_sessions SET status='needs_teacher_review' WHERE id=$1",
          [access.rows[0].session_id],
        );
        await client.query(
          `UPDATE cadas.student_progress sp SET status='developing',updated_at=now()
             FROM cadas.learning_sessions ls
             JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
            WHERE ls.id=$1 AND sp.student_user_id=ls.student_user_id
              AND sp.competency_id=pc.competency_id`,
          [access.rows[0].session_id],
        );
      } else {
        await client.query(
          `UPDATE cadas.learning_sessions ls SET status='assessed'
            WHERE ls.id=$1 AND NOT EXISTS (
              SELECT 1 FROM cadas.answer_submissions s
               WHERE s.session_id=ls.id
                 AND NOT EXISTS (SELECT 1 FROM cadas.teacher_reviews tr WHERE tr.submission_id=s.id)
            )`,
          [access.rows[0].session_id],
        );
        await client.query(
          `INSERT INTO cadas.student_progress
             (student_user_id,competency_id,status,evidence_count,last_evidence_at)
           SELECT ls.student_user_id,pc.competency_id,'ready_for_review',
                  COUNT(DISTINCT s.id)::int,MAX(s.submitted_at)
             FROM cadas.learning_sessions ls
             JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
             JOIN cadas.answer_submissions s ON s.session_id=ls.id
            WHERE ls.id=$1
              AND NOT EXISTS (
                SELECT 1 FROM cadas.answer_submissions pending
                 WHERE pending.session_id=ls.id
                   AND NOT EXISTS (SELECT 1 FROM cadas.teacher_reviews tr WHERE tr.submission_id=pending.id)
              )
              AND NOT EXISTS (
                SELECT 1 FROM cadas.answer_submissions followup
                 JOIN cadas.teacher_reviews tr ON tr.submission_id=followup.id
                WHERE followup.session_id=ls.id AND tr.decision='needs_follow_up'
              )
            GROUP BY ls.student_user_id,pc.competency_id
           ON CONFLICT(student_user_id,competency_id) DO UPDATE
             SET status=CASE WHEN cadas.student_progress.status='teacher_confirmed'
                             THEN 'teacher_confirmed' ELSE 'ready_for_review' END,
                 evidence_count=GREATEST(cadas.student_progress.evidence_count,EXCLUDED.evidence_count),
                 last_evidence_at=GREATEST(cadas.student_progress.last_evidence_at,EXCLUDED.last_evidence_at),
                 updated_at=now()`,
          [access.rows[0].session_id],
        );
      }

      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'submission.teacher_reviewed','answer_submission',$2,$3::jsonb)`,
        [actor.appUserId, parsed.data.submissionId,
         JSON.stringify({ decision: parsed.data.decision, reviewId: result.rows[0].id, priorDecision: prior.rows[0]?.decision ?? null, priorCorrectedScore: prior.rows[0]?.corrected_score ?? null, correctedScore: parsed.data.correctedScore ?? null })],
      );
      return res.status(201).json({ review: result.rows[0] });
    });
  } catch {
    return res.status(500).json({ error: "teacher_review_failed" });
  }
}
