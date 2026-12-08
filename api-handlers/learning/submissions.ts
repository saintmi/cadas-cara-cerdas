import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { withActor } from "../../src/lib/app-db.js";
import { findCanonicalQuestion, validateResponseForQuestion } from "../../src/lib/learning-contract.js";
import { stableJson } from "../../src/lib/stable-json.js";
import { evaluateFreeEssay, type EssayEvaluationContext } from "../../src/lib/essay-evaluator.js";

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
  if (!parsed.success) {
    return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  }
  if (Buffer.byteLength(JSON.stringify(parsed.data.response), "utf8") > 20_000) {
    return res.status(413).json({ error: "response_too_large" });
  }

  const essayAiEnabled = process.env.CADAS_AI_ESSAY_EVALUATION_ENABLED === "true" &&
    process.env.CADAS_AI_ESSAY_BENCHMARK_APPROVED === "true";

  try {
    const result = await withActor(actor, async (client) => {
      const session = await client.query(
        `SELECT ls.id, ls.package_version_id, ls.status, pv.manifest
           FROM cadas.learning_sessions ls
           JOIN cadas.package_versions pv ON pv.id = ls.package_version_id
          WHERE ls.id = $1 AND ls.student_user_id = $2
          FOR UPDATE OF ls`,
        [parsed.data.sessionId, actor.appUserId],
      );
      if (!session.rowCount) return { status: 404 as const, body: { error: "session_not_found" } };

      const question = findCanonicalQuestion(session.rows[0].manifest, parsed.data.questionId);
      if (!question) {
        return { status: 422 as const, body: { error: "question_not_in_package_or_manifest_invalid" } };
      }
      if (!validateResponseForQuestion(question, parsed.data.response).success) {
        return { status: 400 as const, body: { error: "response_type_mismatch" } };
      }
      if (session.rows[0].status !== "in_progress") {
        return { status: 409 as const, body: { error: "session_not_accepting_answers" } };
      }

      const duplicate = await client.query(
        "SELECT * FROM cadas.answer_submissions WHERE idempotency_key = $1",
        [parsed.data.idempotencyKey],
      );
      if (duplicate.rowCount) {
        const existing = duplicate.rows[0];
        const sameRequest =
          existing.student_user_id === actor.appUserId &&
          existing.session_id === parsed.data.sessionId &&
          existing.question_id === parsed.data.questionId &&
          stableJson(existing.response) === stableJson(parsed.data.response);
        if (!sameRequest) {
          return { status: 409 as const, body: { error: "idempotency_key_conflict" } };
        }
        const existingAssessment = await client.query(
          `SELECT id, evaluator_type, score, max_score, outcome, confidence, rationale, created_at
             FROM cadas.assessment_results
            WHERE submission_id = $1
            ORDER BY created_at DESC
            LIMIT 1`,
          [existing.id],
        );
        const savedRationale = existingAssessment.rows[0]?.rationale as Record<string, unknown> | undefined;
        const savedAiEvaluation = existingAssessment.rows[0]?.evaluator_type === "ai_assisted"
          ? {
              status: existingAssessment.rows[0].outcome === "needs_review" ? "needs_review" : "assessed",
              feedback: typeof savedRationale?.feedback === "string" ? savedRationale.feedback : null,
              dimensions: Array.isArray(savedRationale?.dimensions) ? savedRationale.dimensions : [],
              reviewReason: typeof savedRationale?.reviewReason === "string" ? savedRationale.reviewReason : null,
            }
          : null;
        const essayContext = essayAiEnabled && existingAssessment.rows[0]?.evaluator_type !== "ai_assisted"
          ? (await client.query(
              "SELECT cadas.get_essay_evaluation_context($1) AS context",
              [existing.id],
            )).rows[0]?.context ?? null
          : null;
        return {
          status: 200 as const,
          body: { submission: existing, assessment: existingAssessment.rows[0] ?? null, aiEvaluation: savedAiEvaluation, duplicate: true },
          essayContext,
        };
      }

      const attempt = await client.query(
        `SELECT COALESCE(MAX(attempt_no), 0) + 1 AS next_attempt
           FROM cadas.answer_submissions
          WHERE session_id = $1 AND question_id = $2`,
        [parsed.data.sessionId, parsed.data.questionId],
      );
      const inserted = await client.query(
        `INSERT INTO cadas.answer_submissions
           (session_id, student_user_id, package_version_id, question_id,
            attempt_no, idempotency_key, response)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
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
          "SELECT * FROM cadas.answer_submissions WHERE idempotency_key = $1",
          [parsed.data.idempotencyKey],
        );
        const existing = concurrent.rows[0];
        const sameRequest =
          existing &&
          existing.student_user_id === actor.appUserId &&
          existing.session_id === parsed.data.sessionId &&
          existing.question_id === parsed.data.questionId &&
          stableJson(existing.response) === stableJson(parsed.data.response);
        if (!sameRequest) {
          return { status: 409 as const, body: { error: "idempotency_key_conflict" } };
        }
        const existingAssessment = await client.query(
          `SELECT id, evaluator_type, score, max_score, outcome, confidence, rationale, created_at
             FROM cadas.assessment_results
            WHERE submission_id = $1
            ORDER BY created_at DESC
            LIMIT 1`,
          [existing.id],
        );
        const savedRationale = existingAssessment.rows[0]?.rationale as Record<string, unknown> | undefined;
        const savedAiEvaluation = existingAssessment.rows[0]?.evaluator_type === "ai_assisted"
          ? {
              status: existingAssessment.rows[0].outcome === "needs_review" ? "needs_review" : "assessed",
              feedback: typeof savedRationale?.feedback === "string" ? savedRationale.feedback : null,
              dimensions: Array.isArray(savedRationale?.dimensions) ? savedRationale.dimensions : [],
              reviewReason: typeof savedRationale?.reviewReason === "string" ? savedRationale.reviewReason : null,
            }
          : null;
        const essayContext = essayAiEnabled && existingAssessment.rows[0]?.evaluator_type !== "ai_assisted"
          ? (await client.query(
              "SELECT cadas.get_essay_evaluation_context($1) AS context",
              [existing.id],
            )).rows[0]?.context ?? null
          : null;
        return {
          status: 200 as const,
          body: { submission: existing, assessment: existingAssessment.rows[0] ?? null, aiEvaluation: savedAiEvaluation, duplicate: true },
          essayContext,
        };
      }

      // Rubric access and scoring stay inside a narrowly privileged database function.
      // The student runtime role never receives rubric contents or answer keys.
      const assessment = await client.query(
        `SELECT id, evaluator_type, score, max_score, outcome, confidence, rationale, created_at
           FROM cadas.evaluate_and_record_submission($1)`,
        [inserted.rows[0].id],
      );
      await client.query(
        "UPDATE cadas.learning_sessions SET last_activity_at = now() WHERE id = $1",
        [parsed.data.sessionId],
      );

      const essayContext = essayAiEnabled
        ? (await client.query(
            "SELECT cadas.get_essay_evaluation_context($1) AS context",
            [inserted.rows[0].id],
          )).rows[0]?.context ?? null
        : null;

      return {
        status: 201 as const,
        body: {
          submission: inserted.rows[0],
          assessment: assessment.rows[0],
          duplicate: false,
        },
        essayContext,
      };
    });

    const responseBody: Record<string, unknown> = { ...result.body };
    const essayContext = (result as typeof result & { essayContext?: EssayEvaluationContext | null }).essayContext;
    if (essayContext) {
      try {
        const evaluated = await evaluateFreeEssay(essayContext);
        const stored = await withActor(actor, async (client) => client.query(
          "SELECT * FROM cadas.record_essay_evaluation($1, $2, $3::jsonb)",
          [essayContext.submissionId, essayContext.rubricVersion, JSON.stringify(evaluated)],
        ));
        responseBody.assessment = stored.rows[0] ?? responseBody.assessment;
        responseBody.aiEvaluation = {
          status: evaluated.status,
          feedback: evaluated.status === "assessed" ? evaluated.feedback : null,
          dimensions: evaluated.status === "assessed" ? evaluated.dimensions : [],
          reviewReason: evaluated.reviewReason,
          modelId: evaluated.modelId,
          promptVersion: evaluated.promptVersion,
        };
      } catch (error) {
        const code = typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: unknown }).code)
          : "provider_unavailable";
        responseBody.aiEvaluation = {
          status: "unavailable",
          reason: ["provider_not_configured", "provider_unavailable", "provider_invalid_response", "rubric_invalid"].includes(code)
            ? code
            : "evaluation_unavailable",
        };
      }
    }
    delete responseBody.essayContext;
    return res.status(result.status).json(responseBody);
  } catch {
    // withActor rolls the entire transaction back before control reaches this handler.
    return res.status(500).json({ error: "submission_failed" });
  }
}
