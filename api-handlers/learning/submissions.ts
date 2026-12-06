import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { findCanonicalQuestion, validateResponseForQuestion } from "../../src/lib/learning-contract.js";
import { assessCanonicalResponse, bindQuestionRubric } from "../../src/lib/assessment-engine.js";

const schema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().trim().min(1).max(160),
  idempotencyKey: z.string().uuid(),
  response: z.record(z.string(), z.unknown()),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (actor.role !== "student") return res.status(403).json({ error: "student_only" });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  if (JSON.stringify(parsed.data.response).length > 20_000) {
    return res.status(413).json({ error: "response_too_large" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const session = await client.query(
      `SELECT ls.id, ls.package_version_id, ls.status, pv.manifest
         FROM cadas.learning_sessions ls
         JOIN cadas.package_versions pv ON pv.id=ls.package_version_id
        WHERE ls.id=$1 AND ls.student_user_id=$2
        FOR UPDATE`,
      [parsed.data.sessionId, actor.appUserId],
    );
    if (!session.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "session_not_found" });
    }
    const question = findCanonicalQuestion(session.rows[0].manifest, parsed.data.questionId);
    if (!question) {
      await client.query("ROLLBACK");
      return res.status(422).json({ error: "question_not_in_package_or_manifest_invalid" });
    }
    if (!validateResponseForQuestion(question, parsed.data.response).success) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "response_type_mismatch" });
    }
    const duplicate = await client.query(
      "SELECT * FROM cadas.answer_submissions WHERE idempotency_key=$1",
      [parsed.data.idempotencyKey],
    );
    if (duplicate.rowCount) {
      const sameOwner = duplicate.rows[0].student_user_id === actor.appUserId &&
        duplicate.rows[0].session_id === parsed.data.sessionId;
      await client.query("COMMIT");
      if (!sameOwner) return res.status(409).json({ error: "idempotency_key_conflict" });
      return res.status(200).json({ submission: duplicate.rows[0], duplicate: true });
    }

    if (session.rows[0].status !== "in_progress") {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "session_not_accepting_answers" });
    }

    const attempt = await client.query(
      `SELECT COALESCE(MAX(attempt_no),0)+1 AS next_attempt
         FROM cadas.answer_submissions
        WHERE session_id=$1 AND question_id=$2`,
      [parsed.data.sessionId, parsed.data.questionId],
    );
    const inserted = await client.query(
      `INSERT INTO cadas.answer_submissions
         (session_id, student_user_id, package_version_id, question_id,
          attempt_no, idempotency_key, response)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING *`,
      [
        parsed.data.sessionId,
        actor.appUserId,
        session.rows[0].package_version_id,
        parsed.data.questionId,
        attempt.rows[0].next_attempt,
        parsed.data.idempotencyKey,
        JSON.stringify(parsed.data.response),
      ],
    );
    if (!inserted.rowCount) {
      const concurrent = await client.query(
        "SELECT * FROM cadas.answer_submissions WHERE idempotency_key=$1",
        [parsed.data.idempotencyKey],
      );
      const row = concurrent.rows[0];
      const sameOwner = row && row.student_user_id === actor.appUserId && row.session_id === parsed.data.sessionId;
      await client.query("COMMIT");
      if (!sameOwner) return res.status(409).json({ error: "idempotency_key_conflict" });
      return res.status(200).json({ submission: row, duplicate: true });
    }
    const rubricResult = await client.query(
      `SELECT question_id,rubric,version FROM cadas.assessment_rubrics
        WHERE package_version_id=$1 AND question_id=$2 AND active=true`,
      [session.rows[0].package_version_id,parsed.data.questionId],
    );
    const decision = rubricResult.rowCount
      ? assessCanonicalResponse(question,parsed.data.response,bindQuestionRubric(rubricResult.rows[0].question_id,rubricResult.rows[0].rubric))
      : {
          evaluatorType: "rubric" as const, score: null, maxScore: null,
          outcome: "needs_review" as const, confidence: null,
          rationale: { questionId: parsed.data.questionId, reason: "private_rubric_not_configured", requiresTeacherReview: true },
        };
    const assessment = await client.query(
      `INSERT INTO cadas.assessment_results
         (submission_id,evaluator_type,evaluator_version,score,max_score,outcome,confidence,rationale,rubric_version)
       VALUES($1,$2,'cadas-assessment-v1',$3,$4,$5,$6,$7::jsonb,$8)
       RETURNING id,evaluator_type,score,max_score,outcome,confidence,rationale,created_at`,
      [inserted.rows[0].id,decision.evaluatorType,decision.score,decision.maxScore,decision.outcome,
       decision.confidence,JSON.stringify(decision.rationale),rubricResult.rowCount?rubricResult.rows[0].version:null],
    );
    await client.query(
      "UPDATE cadas.learning_sessions SET last_activity_at=now() WHERE id=$1",
      [parsed.data.sessionId],
    );
    await client.query("COMMIT");
    return res.status(201).json({ submission: inserted.rows[0], assessment: assessment.rows[0], duplicate: false });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return res.status(500).json({ error: "submission_failed" });
  } finally {
    client.release();
  }
}
