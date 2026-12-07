import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { buildLearningIntelligence } from "../../src/lib/learning-intelligence.js";

export default async function handler(req: VercelRequest,res: VercelResponse) {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"method_not_allowed"});}
  const actor=await getCadasActor(toRequestHeaders(req.headers));
  if(!actor)return res.status(401).json({error:"unauthorized"});
  if(!["student","guardian","teacher","academic","admin","super_admin"].includes(actor.role))return res.status(403).json({error:"forbidden"});
  return withActor(actor,async client=>{
    let studentIds:string[]=[];
    if(actor.role==="student") studentIds=[actor.appUserId];
    else if(actor.role==="guardian"){
      const r=await client.query("SELECT student_user_id FROM cadas.guardian_students WHERE guardian_user_id=$1",[actor.appUserId]);
      studentIds=r.rows.map(x=>x.student_user_id as string);
    } else if(actor.role==="teacher"){
      const r=await client.query(
        `SELECT DISTINCT cm.student_user_id FROM cadas.class_members cm
          JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
         WHERE ct.teacher_user_id=$1 AND cm.left_at IS NULL ORDER BY cm.student_user_id`,
        [actor.appUserId]);
      studentIds=r.rows.map(x=>x.student_user_id as string);
    } else {
      const r=await client.query("SELECT user_id FROM cadas.student_profiles ORDER BY user_id LIMIT 500");
      studentIds=r.rows.map(x=>x.user_id as string);
    }
    if(!studentIds.length)return res.status(200).json({reports:[]});
    const [studentRows,competencyRows,assessmentRows,eventRows,sessionRows]=await Promise.all([
      client.query(
        `SELECT au.id,au.display_name,sp.student_code FROM cadas.app_users au
          JOIN cadas.student_profiles sp ON sp.user_id=au.id
         WHERE au.id=ANY($1::uuid[]) ORDER BY au.display_name`,[studentIds]),
      client.query(
        `WITH scope AS (
           SELECT student_user_id,competency_id FROM cadas.student_progress WHERE student_user_id=ANY($1::uuid[])
           UNION
           SELECT ls.student_user_id,pc.competency_id FROM cadas.learning_sessions ls
             JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
            WHERE ls.student_user_id=ANY($1::uuid[])
         )
         SELECT sc.student_user_id AS "studentUserId",sc.competency_id AS "competencyId",
                co.code AS "competencyCode",co.name AS "competencyName",sub.name AS "subjectName",
                sp.status AS "masteryStatus"
           FROM scope sc JOIN cadas.competencies co ON co.id=sc.competency_id
           JOIN cadas.subjects sub ON sub.id=co.subject_id
           LEFT JOIN cadas.student_progress sp ON sp.student_user_id=sc.student_user_id AND sp.competency_id=sc.competency_id
          ORDER BY sc.student_user_id,sub.name,co.code`,[studentIds]),
      client.query(
        `SELECT s.student_user_id AS "studentUserId",pc.competency_id AS "competencyId",
                s.session_id AS "sessionId",s.question_id AS "questionId",s.submitted_at AS "submittedAt",
                CASE WHEN tr.decision='corrected' AND tr.corrected_score IS NOT NULL AND ar.max_score>0
                     THEN ROUND(ar.max_score*tr.corrected_score/100,3) ELSE ar.score END AS score,
                ar.max_score AS "maxScore",
                CASE WHEN tr.decision='corrected' AND tr.corrected_score IS NOT NULL
                     THEN CASE WHEN tr.corrected_score>=100 THEN 'correct'
                               WHEN tr.corrected_score>0 THEN 'partially_correct' ELSE 'incorrect' END
                     ELSE COALESCE(ar.outcome,'unverified') END AS outcome
           FROM cadas.answer_submissions s
           JOIN cadas.package_competencies pc ON pc.package_version_id=s.package_version_id
           LEFT JOIN LATERAL (
             SELECT score,max_score,outcome FROM cadas.assessment_results
              WHERE submission_id=s.id ORDER BY review_sequence DESC LIMIT 1
           ) ar ON true
           LEFT JOIN LATERAL (
             SELECT decision,corrected_score FROM cadas.teacher_reviews
              WHERE submission_id=s.id ORDER BY review_sequence DESC LIMIT 1
           ) tr ON true
          WHERE s.student_user_id=ANY($1::uuid[])
          ORDER BY s.student_user_id,pc.competency_id,s.submitted_at`,[studentIds]),
      client.query(
        `SELECT le.student_user_id AS "studentUserId",pc.competency_id AS "competencyId",
                le.session_id AS "sessionId",le.event_type AS "eventType",
                le.occurred_at AS "occurredAt",le.payload
           FROM cadas.learning_events le
           JOIN cadas.package_competencies pc ON pc.package_version_id=le.package_version_id
          WHERE le.student_user_id=ANY($1::uuid[])
          ORDER BY le.occurred_at`,[studentIds]),
      client.query(
        `SELECT ls.student_user_id AS "studentUserId",pc.competency_id AS "competencyId",
                ls.id AS "sessionId",ls.started_at AS "startedAt",ls.completed_at AS "completedAt"
           FROM cadas.learning_sessions ls
           JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
          WHERE ls.student_user_id=ANY($1::uuid[])`,[studentIds]),
    ]);
    const reports=buildLearningIntelligence({
      competencies:competencyRows.rows,
      assessments:assessmentRows.rows,
      events:eventRows.rows,
      sessions:sessionRows.rows,
    },studentRows.rows.map(x=>({id:x.id,displayName:x.display_name,studentCode:x.student_code})));
    return res.status(200).json({reports});
  });
}
