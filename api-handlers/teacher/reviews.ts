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
                    au.display_name AS student_name, ar.outcome AS assessment_outcome,
                    ar.evaluator_type, ar.score AS assessment_score, ar.max_score,
                    ar.rationale AS assessment_evidence, ar.rubric_version
               FROM cadas.teacher_reviews tr
               JOIN cadas.answer_submissions s ON s.id=tr.submission_id
               JOIN cadas.student_profiles st ON st.user_id=s.student_user_id
               JOIN cadas.app_users au ON au.id=st.user_id
               LEFT JOIN LATERAL (
                 SELECT outcome,evaluator_type,score,max_score,rationale,rubric_version
                   FROM cadas.assessment_results
                  WHERE submission_id=s.id
                  ORDER BY created_at DESC LIMIT 1
               ) ar ON true
               JOIN cadas.learning_sessions ls ON ls.id=s.session_id
               JOIN cadas.assignments a ON a.id=ls.assignment_id
               JOIN cadas.class_teachers ct ON ct.class_id=a.class_id
              WHERE tr.teacher_user_id=$1
              ORDER BY tr.review_sequence DESC LIMIT 200`,
            [actor.appUserId],
          )
        : await client.query(
            `SELECT tr.*, s.question_id, s.response, s.submitted_at, st.student_code,
                    au.display_name AS student_name, ar.outcome AS assessment_outcome,
                    ar.evaluator_type, ar.score AS assessment_score, ar.max_score,
                    ar.rationale AS assessment_evidence, ar.rubric_version
               FROM cadas.teacher_reviews tr
               JOIN cadas.answer_submissions s ON s.id=tr.submission_id
               JOIN cadas.student_profiles st ON st.user_id=s.student_user_id
               JOIN cadas.app_users au ON au.id=st.user_id
               LEFT JOIN LATERAL (
                 SELECT outcome,evaluator_type,score,max_score,rationale,rubric_version
                   FROM cadas.assessment_results
                  WHERE submission_id=s.id
                  ORDER BY created_at DESC LIMIT 1
               ) ar ON true
              ORDER BY tr.review_sequence DESC LIMIT 200`,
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
          FOR UPDATE OF ls`,
        [parsed.data.submissionId, actor.appUserId],
      );
      if (!access.rowCount) return res.status(404).json({ error: "submission_not_found_or_forbidden" });

      const result = await client.query(
        `INSERT INTO cadas.teacher_reviews
           (submission_id, teacher_user_id, decision, corrected_score, notes)
         VALUES ($1,$2,$3,$4,$5)
         RETURNING *`,
        [parsed.data.submissionId, actor.appUserId, parsed.data.decision,
         parsed.data.correctedScore ?? null, parsed.data.notes ?? null],
      );
      if (!result.rowCount) throw new Error("Teacher review event was not recorded.");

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
              LEFT JOIN LATERAL (
                SELECT decision FROM cadas.teacher_reviews tr
                 WHERE tr.submission_id=s.id ORDER BY tr.review_sequence DESC LIMIT 1
              ) latest ON true
               WHERE s.session_id=ls.id
                 AND (latest.decision IS NULL OR latest.decision='needs_follow_up')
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
                LEFT JOIN LATERAL (
                  SELECT decision FROM cadas.teacher_reviews tr
                   WHERE tr.submission_id=pending.id ORDER BY tr.review_sequence DESC LIMIT 1
                ) latest ON true
                 WHERE pending.session_id=ls.id
                   AND (latest.decision IS NULL OR latest.decision='needs_follow_up')
              )
            GROUP BY ls.student_user_id,pc.competency_id
           ON CONFLICT(student_user_id,competency_id) DO UPDATE
             SET status=CASE WHEN cadas.student_progress.status='teacher_confirmed'
                             THEN 'teacher_confirmed' ELSE 'ready_for_review' END,
                 updated_at=now()`,
          [access.rows[0].session_id],
        );
      }

      // teacher_reviews is the immutable, submission-scoped audit record.
      // The runtime role intentionally cannot write the privileged audit_logs stream.

      return res.status(201).json({ review: result.rows[0] });
    });
  } catch {
    return res.status(500).json({ error: "teacher_review_failed" });
  }
}
