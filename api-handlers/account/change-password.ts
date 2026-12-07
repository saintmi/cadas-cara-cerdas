import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { auth } from "../../src/lib/auth.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: z.string().min(10).max(128),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });

  try {
    await auth.api.changePassword({
      headers: toRequestHeaders(req.headers),
      body: { currentPassword: parsed.data.currentPassword, newPassword: parsed.data.newPassword, revokeOtherSessions: true },
    });
    await withActor(actor, async (client) => {
      await client.query(
        "UPDATE cadas.app_users SET must_change_password=false,updated_at=now() WHERE id=$1",
        [actor.appUserId],
      );
      await client.query(
        "UPDATE cadas.student_profiles SET must_change_password=false WHERE user_id=$1",
        [actor.appUserId],
      );
    });
    return res.status(200).json({ success: true });
  } catch {
    return res.status(400).json({ error: "password_change_failed" });
  }
}
