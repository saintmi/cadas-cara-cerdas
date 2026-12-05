import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { auth, pool } from "../src/lib/auth.js";

function requestHeaders(req: VercelRequest): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(", "));
  }
  return headers;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const session = await auth.api.getSession({ headers: requestHeaders(req) });
  if (!session) return res.status(401).json({ error: "unauthorized" });

  const result = await pool.query(
    `SELECT u.id, u.display_name, u.role, u.status, u.must_change_password,
            sp.student_code
       FROM cadas.app_users u
       LEFT JOIN cadas.student_profiles sp ON sp.user_id = u.id
      WHERE u.auth_provider = 'better-auth' AND u.auth_subject = $1
      LIMIT 1`,
    [session.user.id],
  );
  const profile = result.rows[0];
  if (!profile || profile.status !== "active") {
    return res.status(403).json({ error: "account_not_active" });
  }
  return res.status(200).json({ user: profile });
}
