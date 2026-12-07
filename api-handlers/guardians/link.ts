import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  guardianUserId: z.string().uuid(),
  studentUserId: z.string().uuid(),
  relationship: z.string().trim().min(2).max(40),
});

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
      `SELECT 1
         FROM cadas.guardian_profiles gp
         JOIN cadas.app_users gau ON gau.id=gp.user_id AND gau.status='active' AND gau.role='guardian'
         JOIN cadas.student_profiles sp ON sp.user_id=$2
         JOIN cadas.app_users sau ON sau.id=sp.user_id AND sau.status='active' AND sau.role='student'
        WHERE gp.user_id=$1 LIMIT 1`,
      [parsed.data.guardianUserId, parsed.data.studentUserId],
    );
    if (!valid.rowCount) return res.status(404).json({ error: "guardian_or_student_not_found" });

    const result = await client.query(
      `INSERT INTO cadas.guardian_students(guardian_user_id,student_user_id,relationship)
       VALUES($1,$2,$3) ON CONFLICT DO NOTHING
       RETURNING guardian_user_id,student_user_id,relationship`,
      [parsed.data.guardianUserId, parsed.data.studentUserId, parsed.data.relationship],
    );
    await client.query(
      `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
       VALUES($1,'guardian.student_linked','student',$2,$3::jsonb)`,
      [actor.appUserId, parsed.data.studentUserId, JSON.stringify({ guardianUserId: parsed.data.guardianUserId })],
    );
    return res.status(201).json({ relationship: result.rows[0] ?? null, alreadyLinked: !result.rowCount });
  });
}
