import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { withActor } from "../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  return withActor(actor, async (client) => {
    const result = await client.query(
      `SELECT u.id, u.display_name, u.role, u.status, u.must_change_password,
              sp.student_code
         FROM cadas.app_users u
         LEFT JOIN cadas.student_profiles sp ON sp.user_id=u.id
        WHERE u.id=$1 LIMIT 1`,
      [actor.appUserId],
    );
    const profile = result.rows[0];
    if (!profile || profile.status !== "active") return res.status(403).json({ error: "account_not_active" });
    return res.status(200).json({ user: profile });
  });
}
