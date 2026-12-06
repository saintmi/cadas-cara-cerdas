import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  classId: z.string().uuid(),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  deliveryMode: z.enum(["online", "offline"]),
  location: z.string().trim().max(240).nullable().optional(),
}).refine(value => new Date(value.endsAt) > new Date(value.startsAt), {
  message: "endsAt must be after startsAt",
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    let scope = "";
    const params: string[] = [];
    if (actor.role === "teacher") {
      params.push(actor.appUserId);
      scope = "WHERE EXISTS (SELECT 1 FROM cadas.class_teachers ct WHERE ct.class_id=cs.class_id AND ct.teacher_user_id=$1)";
    } else if (actor.role === "student") {
      params.push(actor.appUserId);
      scope = "WHERE EXISTS (SELECT 1 FROM cadas.class_members cm WHERE cm.class_id=cs.class_id AND cm.student_user_id=$1 AND cm.left_at IS NULL)";
    } else if (actor.role === "guardian") {
      params.push(actor.appUserId);
      scope = "WHERE EXISTS (SELECT 1 FROM cadas.class_members cm JOIN cadas.guardian_students gs ON gs.student_user_id=cm.student_user_id WHERE cm.class_id=cs.class_id AND cm.left_at IS NULL AND gs.guardian_user_id=$1)";
    } else if (!["super_admin", "admin", "academic"].includes(actor.role)) {
      return res.status(403).json({ error: "forbidden" });
    }
    const result = await pool.query(
      `SELECT cs.id,cs.class_id,cs.starts_at,cs.ends_at,cs.delivery_mode,cs.location,
              c.name AS class_name,c.code AS class_code,s.name AS subject_name
         FROM cadas.class_schedules cs
         JOIN cadas.classes c ON c.id=cs.class_id
         JOIN cadas.subjects s ON s.id=c.subject_id
         ${scope}
        ORDER BY cs.starts_at ASC
        LIMIT 500`,
      params,
    );
    return res.status(200).json({ schedules: result.rows });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const classResult = await client.query(
      "SELECT id FROM cadas.classes WHERE id=$1 AND status='active' FOR UPDATE",
      [parsed.data.classId],
    );
    if (!classResult.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "active_class_not_found" });
    }
    const result = await client.query(
      `INSERT INTO cadas.class_schedules(class_id,starts_at,ends_at,delivery_mode,location)
       VALUES($1,$2,$3,$4,$5)
       RETURNING id,class_id,starts_at,ends_at,delivery_mode,location`,
      [parsed.data.classId,parsed.data.startsAt,parsed.data.endsAt,parsed.data.deliveryMode,parsed.data.location ?? null],
    );
    await client.query(
      `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
       VALUES($1,'class.schedule_created','class_schedule',$2,$3::jsonb)`,
      [actor.appUserId,result.rows[0].id,JSON.stringify({classId:parsed.data.classId,deliveryMode:parsed.data.deliveryMode})],
    );
    await client.query("COMMIT");
    return res.status(201).json({ schedule: result.rows[0] });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return res.status(500).json({ error: "schedule_creation_failed" });
  } finally {
    client.release();
  }
}
