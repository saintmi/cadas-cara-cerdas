import type { VercelRequest,VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor,toRequestHeaders } from "../../src/lib/server-auth.js";
import { findCanonicalQuestion } from "../../src/lib/learning-contract.js";
import { essayRubricSchema } from "../../src/lib/essay-evaluator.js";

const rubricSchema=z.object({
  packageVersionId:z.string().uuid(),
  questionId:z.string().trim().min(1).max(160),
  rubric:z.object({
    maxScore:z.number().positive().max(10000),
    acceptedAnswers:z.array(z.string().max(1000)).max(100).optional(),
    numericAnswer:z.number().finite().optional(),
    numericTolerance:z.number().min(0).max(1000000).optional(),
    correctOptionIds:z.array(z.string().min(1).max(80)).min(1).max(30).optional(),
    correctValue:z.boolean().optional(),
    correctOrder:z.array(z.string().min(1).max(80)).max(100).optional(),
    correctMatches:z.record(z.string(),z.string()).optional(),
    partialCredit:z.boolean().optional(),
    minimumConfidence:z.number().min(0).max(1).optional(),
    essayRubric:essayRubricSchema.optional(),
  }).strict(),
});

export default async function handler(req:VercelRequest,res:VercelResponse){
  res.setHeader("Cache-Control","no-store");
  const actor=await getCadasActor(toRequestHeaders(req.headers));
  if(!actor)return res.status(401).json({error:"unauthorized"});
  if(!["super_admin","admin","academic"].includes(actor.role))return res.status(403).json({error:"academic_only"});
  if(req.method!=="PUT"){
    res.setHeader("Allow","PUT");
    return res.status(405).json({error:"method_not_allowed"});
  }
  const parsed=rubricSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:"invalid_input",details:z.flattenError(parsed.error)});
  try {
    return await withActor(actor,async(client)=>{
      const version=await client.query(
        "SELECT id,manifest,publication_status FROM cadas.package_versions WHERE id=$1 FOR UPDATE",
        [parsed.data.packageVersionId],
      );
      if(!version.rowCount)return res.status(404).json({error:"package_version_not_found"});
      if(!["approved","published"].includes(version.rows[0].publication_status))
        return res.status(409).json({error:"package_version_not_approved"});
      const question=findCanonicalQuestion(version.rows[0].manifest,parsed.data.questionId);
      if(!question)return res.status(422).json({error:"question_not_in_manifest"});
      const rubric=parsed.data.rubric;
      if(rubric.essayRubric && question.responseType!=="long_text")
        return res.status(422).json({error:"essay_rubric_requires_long_text_question"});
      if(question.responseType==="single_choice" && (rubric.correctOptionIds?.length!==1 || rubric.correctOptionIds.some(id=>!(question.options??[]).some(o=>o.id===id))))
        return res.status(422).json({error:"single_choice_rubric_invalid"});
      if(question.responseType==="multiple_choice" && (!rubric.correctOptionIds?.length || rubric.correctOptionIds.some(id=>!(question.options??[]).some(o=>o.id===id))))
        return res.status(422).json({error:"multiple_choice_rubric_invalid"});
      const current=await client.query(
        "SELECT COALESCE(MAX(version),0)::int AS version FROM cadas.assessment_rubrics WHERE package_version_id=$1 AND question_id=$2",
        [parsed.data.packageVersionId,parsed.data.questionId],
      );
      await client.query(
        "UPDATE cadas.assessment_rubrics SET active=false,updated_at=now() WHERE package_version_id=$1 AND question_id=$2 AND active=true",
        [parsed.data.packageVersionId,parsed.data.questionId],
      );
      const saved=await client.query(
        `INSERT INTO cadas.assessment_rubrics(package_version_id,question_id,rubric,version,created_by)
         VALUES($1,$2,$3::jsonb,$4,$5) RETURNING id,package_version_id,question_id,version,active,created_at`,
        [parsed.data.packageVersionId,parsed.data.questionId,JSON.stringify(rubric),current.rows[0].version+1,actor.appUserId],
      );
      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'assessment.rubric_versioned','assessment_rubric',$2,$3::jsonb)`,
        [actor.appUserId,saved.rows[0].id,JSON.stringify({packageVersionId:parsed.data.packageVersionId,questionId:parsed.data.questionId,version:current.rows[0].version+1})],
      );
      return res.status(201).json({rubric:saved.rows[0]});
    });
  } catch {
    return res.status(500).json({error:"rubric_save_failed"});
  }
}
