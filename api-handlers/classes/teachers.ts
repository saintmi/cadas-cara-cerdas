import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({ classId: z.string().uuid(), teacherUserId: z.string().uuid() });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
  return withActor(actor, async (client) => {
    const valid = await client.query(
      `SELECT c.id
         FROM cadas.classes c
         JOIN cadas.teacher_profiles tp ON tp.user_id=$2
         JOIN cadas.app_users au ON au.id=tp.user_id AND au.status='active' AND au.role='teacher'
        WHERE c.id=$1 LIMIT 1`,
      [parsed.data.classId, parsed.data.teacherUserId],
    );
    if (!valid.rowCount) return res.status(404).json({ error: "class_or_teacher_not_found" });
  
    try {
      const result = await client.query(
        `INSERT INTO cadas.class_teachers(class_id,teacher_user_id)
         VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING class_id,teacher_user_id`,
        [parsed.data.classId, parsed.data.teacherUserId],
      );
      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'class.teacher_assigned','class',$2,$3::jsonb)`,
        [actor.appUserId, parsed.data.classId, JSON.stringify({ teacherUserId: parsed.data.teacherUserId })],
      );
      return res.status(201).json({ assignment: result.rows[0] ?? null, alreadyAssigned: !result.rowCount });
    } catch {
      return res.status(500).json({ error: "teacher_assignment_failed" });
    }
  });
}
