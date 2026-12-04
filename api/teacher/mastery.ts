import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types";
import { z } from "zod";
import { pool } from "../../src/lib/auth";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth";

const schema = z.object({
  studentUserId: z.string().uuid(),
  competencyId: z.string().uuid(),
  decision: z.enum(["teacher_confirmed", "developing"]),
  notes: z.string().trim().max(4000).nullable().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (actor.role !== "teacher") return res.status(403).json({ error: "teacher_only" });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const evidence = await client.query(
      `SELECT sp.status
         FROM cadas.student_progress sp
        WHERE sp.student_user_id=$1 AND sp.competency_id=$2
          AND EXISTS (
            SELECT 1
              FROM cadas.class_members cm
              JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
              JOIN cadas.assignments a ON a.class_id=cm.class_id
              JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id AND ls.student_user_id=cm.student_user_id
              JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id
             WHERE cm.student_user_id=$1 AND cm.left_at IS NULL
               AND ct.teacher_user_id=$3 AND pc.competency_id=$2
          )
        FOR UPDATE`,
      [parsed.data.studentUserId, parsed.data.competencyId, actor.appUserId],
    );
    if (!evidence.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "competency_evidence_not_found_or_forbidden" });
    }
    if (evidence.rows[0].status !== "ready_for_review" && evidence.rows[0].status !== "developing") {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "competency_not_ready_for_teacher_decision" });
    }

    const decision = await client.query(
      `INSERT INTO cadas.mastery_decisions
         (student_user_id,competency_id,teacher_user_id,decision,notes)
       VALUES($1,$2,$3,$4,$5) RETURNING *`,
      [parsed.data.studentUserId, parsed.data.competencyId, actor.appUserId, parsed.data.decision, parsed.data.notes ?? null],
    );
    await client.query(
      `UPDATE cadas.student_progress
          SET status=$3,updated_at=now()
        WHERE student_user_id=$1 AND competency_id=$2`,
      [parsed.data.studentUserId, parsed.data.competencyId, parsed.data.decision],
    );
    await client.query(
      `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
       VALUES($1,'competency.mastery_decided','student_progress',$2,$3::jsonb)`,
      [actor.appUserId, parsed.data.studentUserId, JSON.stringify({ competencyId: parsed.data.competencyId, decision: parsed.data.decision, masteryDecisionId: decision.rows[0].id })],
    );
    await client.query("COMMIT");
    return res.status(201).json({ decision: decision.rows[0] });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return res.status(500).json({ error: "mastery_decision_failed" });
  } finally {
    client.release();
  }
}
