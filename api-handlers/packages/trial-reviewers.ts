import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), userId: z.string().uuid(), trialRole: z.enum(["trial_teacher","trial_student"]) }),
  z.object({ action: z.literal("disable"), userId: z.string().uuid() }),
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["admin","super_admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });

  return withActor(actor, async (client) => {
    if (req.method === "GET") {
      const result = await client.query(
        `SELECT r.user_id, u.display_name, u.email, u.role, r.trial_role, r.enabled, r.assigned_at
           FROM cadas.package_trial_reviewers r
           JOIN cadas.app_users u ON u.id=r.user_id
          ORDER BY r.trial_role, u.display_name`,
      );
      return res.status(200).json({ reviewers: result.rows });
    }
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
    if (parsed.data.action === "disable") {
      const result = await client.query(
        `UPDATE cadas.package_trial_reviewers SET enabled=false
          WHERE user_id=$1 RETURNING user_id`,
        [parsed.data.userId],
      );
      if (!result.rowCount) return res.status(404).json({ error: "trial_reviewer_not_found" });
      return res.status(200).json({ disabled: true });
    }
    const expectedRole = parsed.data.trialRole === "trial_teacher" ? "teacher" : "student";
    const account = await client.query(
      `SELECT u.id FROM cadas.app_users u
        WHERE u.id=$1 AND u.role=$2 AND u.status='active'
          AND (($2='teacher' AND EXISTS (SELECT 1 FROM cadas.teacher_profiles p WHERE p.user_id=u.id))
            OR ($2='student' AND EXISTS (SELECT 1 FROM cadas.student_profiles p WHERE p.user_id=u.id)))`,
      [parsed.data.userId, expectedRole],
    );
    if (!account.rowCount) return res.status(422).json({ error: "reviewer_account_role_or_profile_mismatch" });
    await client.query(
      `INSERT INTO cadas.package_trial_reviewers(user_id,trial_role,enabled,assigned_by)
       VALUES($1,$2,true,$3)
       ON CONFLICT(user_id) DO UPDATE
         SET trial_role=EXCLUDED.trial_role, enabled=true, assigned_by=EXCLUDED.assigned_by, assigned_at=now()`,
      [parsed.data.userId, parsed.data.trialRole, actor.appUserId],
    );
    return res.status(201).json({ assigned: true });
  });
}
