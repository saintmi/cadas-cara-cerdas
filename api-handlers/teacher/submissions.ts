import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });

  const params: unknown[] = [];
  let scope = "";
  if (actor.role === "teacher") {
    params.push(actor.appUserId);
    scope = "AND EXISTS (SELECT 1 FROM cadas.class_teachers ct WHERE ct.class_id=a.class_id AND ct.teacher_user_id=$1)";
  }
  return withActor(actor, async (client) => {
    const result = await client.query(
      `SELECT s.id AS submission_id, s.question_id, s.response, s.attempt_no, s.submitted_at,
              st.student_code, au.display_name AS student_name,
              a.id AS assignment_id, a.title AS assignment_title,
              c.id AS class_id, c.name AS class_name,
              ls.id AS session_id, ar.score AS assessment_score, ar.max_score,\n              ar.outcome AS assessment_outcome, ar.evaluator_type, ar.evaluator_version,\n              ar.rationale AS assessment_evidence, ar.rubric_version,
              tr.decision AS previous_review_decision
         FROM cadas.answer_submissions s
         JOIN cadas.learning_sessions ls ON ls.id=s.session_id
         JOIN cadas.assignments a ON a.id=ls.assignment_id
         JOIN cadas.classes c ON c.id=a.class_id
         JOIN cadas.student_profiles st ON st.user_id=s.student_user_id
         JOIN cadas.app_users au ON au.id=st.user_id
         LEFT JOIN LATERAL (
           SELECT score,max_score,outcome,evaluator_type,evaluator_version,rationale,rubric_version FROM cadas.assessment_results
            WHERE submission_id=s.id ORDER BY created_at DESC LIMIT 1
         ) ar ON true
         LEFT JOIN LATERAL (
           SELECT decision FROM cadas.teacher_reviews
            WHERE submission_id=s.id ORDER BY review_sequence DESC LIMIT 1
         ) tr ON true
        WHERE (tr.decision IS NULL OR tr.decision='needs_follow_up') ${scope}
        ORDER BY s.submitted_at ASC
        LIMIT 300`,
      params,
    );
    return res.status(200).json({ submissions: result.rows });
  });
}
