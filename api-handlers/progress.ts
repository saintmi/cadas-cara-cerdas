import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { pool } from "../src/lib/auth.js";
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

  const result = await pool.query(
    `SELECT sp.student_user_id, sp.competency_id, au.display_name AS student_name, st.student_code,
            co.code AS competency_code, co.name AS competency_name,
            sub.name AS subject_name, al.education_level, al.grade,
            sp.status, sp.evidence_count, sp.last_evidence_at, sp.updated_at
       FROM cadas.student_progress sp
       JOIN cadas.student_profiles st ON st.user_id=sp.student_user_id
       JOIN cadas.app_users au ON au.id=sp.student_user_id
       JOIN cadas.competencies co ON co.id=sp.competency_id
       JOIN cadas.subjects sub ON sub.id=co.subject_id
       LEFT JOIN cadas.academic_levels al ON al.id=co.academic_level_id
      WHERE ${scope}
      ORDER BY au.display_name, sub.name, co.code`,
    params,
  );
  return res.status(200).json({ progress: result.rows });
}
