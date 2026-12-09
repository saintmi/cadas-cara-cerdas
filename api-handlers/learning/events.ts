import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { validateLearningEventPayload, findCanonicalQuestion } from "../../src/lib/learning-contract.js";

const allowedEvents = [
  "session.started", "session.resumed", "session.completed",
  "question.viewed", "answer.submitted", "hint.shown",
  "explanation.shown", "game.completed", "test.started", "test.submitted",
  "method.standard_used", "method.fast_used",
] as const;

const schema = z.object({
  sessionId: z.string().uuid(),
  eventId: z.string().uuid(),
  eventType: z.enum(allowedEvents),
  occurredAt: z.iso.datetime().optional(),
  payload: z.record(z.string(), z.unknown()).default({}),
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
  if (JSON.stringify(parsed.data.payload).length > 20_000) return res.status(413).json({ error: "payload_too_large" });

  const payloadValidation = validateLearningEventPayload(parsed.data.eventType, parsed.data.payload);
  if (!payloadValidation.success) return res.status(400).json({ error: "invalid_event_payload" });

  try {
    return await withActor(actor, async (client) => {
    const session = await client.query(
      `SELECT ls.id,ls.status,pv.manifest FROM cadas.learning_sessions ls JOIN cadas.package_versions pv ON pv.id=ls.package_version_id
        WHERE ls.id=$1 AND ls.student_user_id=$2 FOR UPDATE OF ls`,
      [parsed.data.sessionId, actor.appUserId],
    );
    if (!session.rowCount) {
      return res.status(404).json({ error: "session_not_found" });
    }

    const questionId = typeof parsed.data.payload.questionId === "string" ? parsed.data.payload.questionId : null;
    if (questionId && !findCanonicalQuestion(session.rows[0].manifest, questionId)) {
      return res.status(422).json({ error: "question_not_in_package_or_manifest_invalid" });
    }

    const occurredAt = parsed.data.occurredAt ?? new Date().toISOString();
    const duplicate = await client.query(
      `SELECT id,event_id,event_type,received_at,student_user_id,session_id,
              (event_type=$2 AND payload=$3::jsonb AND occurred_at=$4::timestamptz) AS same_request
         FROM cadas.learning_events WHERE event_id=$1`,
      [parsed.data.eventId,parsed.data.eventType,JSON.stringify(parsed.data.payload),occurredAt],
    );
    if (duplicate.rowCount) {
      const row = duplicate.rows[0];
      const sameOwner = row.student_user_id === actor.appUserId && row.session_id === parsed.data.sessionId;
      if (!sameOwner || !row.same_request) return res.status(409).json({ error: "event_id_conflict" });
      return res.status(200).json({ event: row, duplicate: true });
    }

    if (session.rows[0].status !== "in_progress" &&
        !(parsed.data.eventType === "session.completed" && session.rows[0].status === "assessed")) {
      return res.status(409).json({ error: "session_not_accepting_events" });
    }

    if (parsed.data.eventType === "session.completed") {
      const completion = await client.query(
        `WITH required_questions AS (
           SELECT q->>'id' AS question_id
             FROM jsonb_array_elements(COALESCE($2::jsonb->'questions','[]'::jsonb)) q
            WHERE COALESCE(q->>'required','true') <> 'false'
         ), latest_assessments AS (
           SELECT DISTINCT ON (s.question_id) s.question_id, ar.outcome, tr.decision
             FROM cadas.answer_submissions s
             JOIN LATERAL (
               SELECT outcome FROM cadas.assessment_results
                WHERE submission_id=s.id
                ORDER BY created_at DESC LIMIT 1
             ) ar ON true
             LEFT JOIN LATERAL (
               SELECT decision FROM cadas.teacher_reviews
                WHERE submission_id=s.id
                ORDER BY review_sequence DESC LIMIT 1
             ) tr ON true
            WHERE s.session_id=$1
            ORDER BY s.question_id,s.attempt_no DESC
         )
         SELECT rq.question_id
           FROM required_questions rq
           LEFT JOIN latest_assessments la ON la.question_id=rq.question_id
          WHERE la.outcome IS DISTINCT FROM 'correct'
            AND la.decision IS DISTINCT FROM 'confirmed'
            AND la.decision IS DISTINCT FROM 'corrected'
          ORDER BY rq.question_id`,
        [parsed.data.sessionId, JSON.stringify(session.rows[0].manifest)],
      );
      if (completion.rowCount) {
        return res.status(409).json({
          error: "required_items_not_corrected",
          incompleteQuestionIds: completion.rows.map((row) => row.question_id),
        });
      }
    }

    const inserted = await client.query(
      `INSERT INTO cadas.learning_events
         (event_id,session_id,student_user_id,package_version_id,event_type,occurred_at,payload)
       SELECT $1,ls.id,ls.student_user_id,ls.package_version_id,$4,$5,$6::jsonb
         FROM cadas.learning_sessions ls
        WHERE ls.id=$2 AND ls.student_user_id=$3
       ON CONFLICT (event_id) DO NOTHING
       RETURNING id,event_id,event_type,received_at`,
      [
        parsed.data.eventId,
        parsed.data.sessionId,
        actor.appUserId,
        parsed.data.eventType,
        occurredAt,
        JSON.stringify(parsed.data.payload),
      ],
    );

    if (!inserted.rowCount) {
      const concurrent = await client.query(
        `SELECT id,event_id,event_type,received_at,student_user_id,session_id,
                (event_type=$2 AND payload=$3::jsonb AND occurred_at=$4::timestamptz) AS same_request
           FROM cadas.learning_events WHERE event_id=$1`,
        [parsed.data.eventId,parsed.data.eventType,JSON.stringify(parsed.data.payload),occurredAt],
      );
      const row = concurrent.rows[0];
      const sameOwner = row && row.student_user_id === actor.appUserId && row.session_id === parsed.data.sessionId;
      if (!sameOwner || !row.same_request) return res.status(409).json({ error: "event_id_conflict" });
      return res.status(200).json({ event: row, duplicate: true });
    }

    if (parsed.data.eventType === "session.completed") {
      await client.query(
        "UPDATE cadas.learning_sessions SET status='submitted',completed_at=now(),last_activity_at=now() WHERE id=$1",
        [parsed.data.sessionId],
      );
    } else {
      await client.query(
        "UPDATE cadas.learning_sessions SET last_activity_at=now() WHERE id=$1",
        [parsed.data.sessionId],
      );
    }
    return res.status(201).json({ event: inserted.rows[0], duplicate: false });
    });
  } catch {
    return res.status(500).json({ error: "event_persistence_failed" });
  }
}
