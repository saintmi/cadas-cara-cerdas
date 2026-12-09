import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { isAllowedLearningContentUri } from "../../src/lib/learning-bridge.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId : "";
  if (!/^[0-9a-f-]{36}$/i.test(sessionId)) return res.status(400).json({ error: "invalid_session_id" });

  return withActor(actor, async (client) => {
  const result = await client.query(
    `SELECT ls.id, ls.status, ls.package_version_id, ls.client_resume_state,
            pv.version, pv.package_type, pv.content_uri, pv.content_sha256,
            a.title AS assignment_title
       FROM cadas.learning_sessions ls
       JOIN cadas.assignments a ON a.id=ls.assignment_id
       JOIN cadas.package_versions pv ON pv.id=ls.package_version_id
      WHERE ls.id=$1
        AND (
          ($2='student' AND ls.student_user_id=$3)
          OR ($2 IN ('super_admin','admin'))
          OR ($2='teacher' AND EXISTS (
            SELECT 1 FROM cadas.class_teachers ct
             WHERE ct.class_id=a.class_id AND ct.teacher_user_id=$3
          ))
        )
      LIMIT 1`,
    [sessionId, actor.role, actor.appUserId],
  );
  if (!result.rowCount) return res.status(404).json({ error: "session_not_found" });
  const row = result.rows[0];
  if (actor.role === "student" && !["in_progress", "submitted"].includes(row.status)) {
    return res.status(409).json({ error: "session_not_open" });
  }
  if (!row.content_uri) return res.status(409).json({ error: "learning_content_not_attached" });
  if (!isAllowedLearningContentUri(row.content_uri)) return res.status(409).json({ error: "learning_content_origin_not_allowed" });
  const [answers, events] = await Promise.all([
    client.query(
      `SELECT s.question_id,s.response,s.attempt_no,s.submitted_at,
              CASE WHEN ar.id IS NULL THEN NULL ELSE jsonb_build_object(
                'id',ar.id,'evaluatorType',ar.evaluator_type,'score',ar.score,
                'maxScore',ar.max_score,'outcome',ar.outcome,'confidence',ar.confidence,
                'rationale',ar.rationale,'createdAt',ar.created_at
              ) END AS assessment
         FROM cadas.answer_submissions s
         LEFT JOIN LATERAL (
           SELECT id,evaluator_type,score,max_score,outcome,confidence,rationale,created_at
             FROM cadas.assessment_results
            WHERE submission_id=s.id
            ORDER BY created_at DESC LIMIT 1
         ) ar ON true
        WHERE s.session_id=$1
        ORDER BY s.submitted_at,s.attempt_no`,
      [sessionId],
    ),
    client.query(
      `SELECT event_id,event_type,occurred_at,payload
         FROM cadas.learning_events
        WHERE session_id=$1
        ORDER BY occurred_at
        LIMIT 500`,
      [sessionId],
    ),
  ]);
  return res.status(200).json({
    session: {
      ...row,
      resume_state: { answers: answers.rows, events: events.rows, drafts: row.client_resume_state?.drafts ?? {} },
      can_submit: row.status === "in_progress",
    },
  });
  });
}
