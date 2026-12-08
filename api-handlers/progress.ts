import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { withActor } from "../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  let scope = "";
  const params: string[] = [];
  if (actor.role === "student") {
    params.push(actor.appUserId);
    scope = "sp.student_user_id=$1";
  } else if (actor.role === "guardian") {
    params.push(actor.appUserId);
    scope = "sp.student_user_id IN (SELECT student_user_id FROM cadas.guardian_students WHERE guardian_user_id=$1)";
  } else if (actor.role === "teacher") {
    params.push(actor.appUserId);
    scope = `EXISTS (
      SELECT 1
        FROM cadas.class_members cm
        JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
        JOIN cadas.assignments a ON a.class_id=cm.class_id
        JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id
                                      AND ls.student_user_id=cm.student_user_id
        JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
                                          AND pc.competency_id=sp.competency_id
       WHERE cm.student_user_id=sp.student_user_id
         AND cm.left_at IS NULL
         AND ct.teacher_user_id=$1
    )`;
  } else if (actor.role === "admin" || actor.role === "super_admin" || actor.role === "academic") {
    scope = "TRUE";
  } else {
    return res.status(403).json({ error: "forbidden" });
  }

  return withActor(actor, async (client) => {
    const result = await client.query(
    `WITH latest_submissions AS (
       SELECT DISTINCT ON (s.session_id,s.question_id)
              s.id,s.session_id,s.student_user_id,s.question_id,s.submitted_at
         FROM cadas.answer_submissions s
        ORDER BY s.session_id,s.question_id,s.attempt_no DESC,s.submitted_at DESC
     ), latest_assessments AS (
       SELECT DISTINCT ON (ar.submission_id)
              ar.submission_id,ar.score,ar.max_score,ar.outcome,ar.confidence,ar.created_at
         FROM cadas.assessment_results ar
        ORDER BY ar.submission_id,ar.created_at DESC
     ), evidence AS (
       SELECT ls.student_user_id,pc.competency_id,
              COUNT(DISTINCT ls.id)::int AS session_count,
              COUNT(DISTINCT s.id)::int AS submitted_questions,
              COUNT(DISTINCT a.submission_id)::int AS assessed_questions,
              COUNT(DISTINCT a.submission_id) FILTER (WHERE a.outcome='correct')::int AS correct_questions,
              COUNT(DISTINCT a.submission_id) FILTER (WHERE a.outcome='partially_correct')::int AS partial_questions,
              COUNT(DISTINCT a.submission_id) FILTER (WHERE a.outcome='incorrect')::int AS incorrect_questions,
              COUNT(DISTINCT a.submission_id) FILTER (WHERE a.outcome IN ('needs_review','unverified'))::int AS review_questions,
              SUM(a.score) AS awarded_score,SUM(a.max_score) AS possible_score,
              MAX(a.created_at) AS last_assessed_at
         FROM cadas.learning_sessions ls
         JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
         LEFT JOIN latest_submissions s ON s.session_id=ls.id
         LEFT JOIN latest_assessments a ON a.submission_id=s.id
        GROUP BY ls.student_user_id,pc.competency_id
     )
    SELECT sp.student_user_id, sp.competency_id, au.display_name AS student_name, st.student_code,
           co.code AS competency_code, co.name AS competency_name,
           sub.name AS subject_name, al.education_level, al.grade,
           sp.status, sp.evidence_count, sp.last_evidence_at, sp.updated_at,
           COALESCE(ev.session_count,0) AS session_count,
           COALESCE(ev.submitted_questions,0) AS submitted_questions,
           COALESCE(ev.assessed_questions,0) AS assessed_questions,
           COALESCE(ev.correct_questions,0) AS correct_questions,
           COALESCE(ev.partial_questions,0) AS partial_questions,
           COALESCE(ev.incorrect_questions,0) AS incorrect_questions,
           COALESCE(ev.review_questions,0) AS review_questions,
           ev.awarded_score,ev.possible_score,ev.last_assessed_at,
           CASE WHEN ev.possible_score>0 THEN ROUND((ev.awarded_score/ev.possible_score)*100,2) ELSE NULL END AS assessed_score_percent,
           CASE WHEN ev.submitted_questions>ev.assessed_questions THEN true ELSE false END AS has_unassessed_evidence,
           CASE WHEN ev.review_questions>0 THEN true ELSE false END AS requires_teacher_review
      FROM cadas.student_progress sp
      JOIN cadas.student_profiles st ON st.user_id=sp.student_user_id
      JOIN cadas.app_users au ON au.id=sp.student_user_id
      JOIN cadas.competencies co ON co.id=sp.competency_id
      JOIN cadas.subjects sub ON sub.id=co.subject_id
      LEFT JOIN cadas.academic_levels al ON al.id=co.academic_level_id
      LEFT JOIN evidence ev ON ev.student_user_id=sp.student_user_id AND ev.competency_id=sp.competency_id
     WHERE ${scope}
     ORDER BY au.display_name,sub.name,co.code`,
    params,
  );
  return res.status(200).json({ progress: result.rows });
  });
}
