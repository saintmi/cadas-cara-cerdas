import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { timingSafeEqual } from "node:crypto";
import { auth, pool } from "../../src/lib/auth.js";

const ADMIN_EMAIL = "koenbroto@gmail.com";
const ADMIN_NAME = "Super Admin CADAS";

function tokenMatches(supplied: string | undefined, expected: string): boolean {
  if (!supplied) return false;
  const left = Buffer.from(supplied);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const bootstrapPassword = process.env.CADAS_BOOTSTRAP_ADMIN_PASSWORD;
  const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;
  if (!bootstrapPassword || bootstrapPassword.length < 32 || !provisioningSecret) {
    return res.status(503).json({ error: "bootstrap_not_configured" });
  }

  const authorization = req.headers.authorization;
  const bearer = typeof authorization === "string" && authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : undefined;
  if (!tokenMatches(bearer, bootstrapPassword)) {
    return res.status(401).json({ error: "unauthorized" });
  }

  const existingAppUser = await pool.query(
    "SELECT id FROM cadas.app_users WHERE lower(email)=lower($1) LIMIT 1",
    [ADMIN_EMAIL],
  );
  if (existingAppUser.rowCount) {
    return res.status(409).json({ error: "admin_account_already_exists" });
  }

  const existingAuthUser = await pool.query(
    'SELECT id FROM auth."user" WHERE lower(email)=lower($1) LIMIT 1',
    [ADMIN_EMAIL],
  );
  if (existingAuthUser.rowCount) {
    return res.status(409).json({ error: "auth_identity_already_exists_manual_review_required" });
  }

  let authUserId: string | undefined;
  try {
    const created = await auth.api.signUpEmail({
      headers: new Headers({ "x-cadas-provisioning-key": provisioningSecret }),
      body: {
        email: ADMIN_EMAIL,
        name: ADMIN_NAME,
        password: bootstrapPassword,
      },
    });
    authUserId = created.user.id;

    await pool.query(
      `INSERT INTO cadas.app_users
         (auth_provider, auth_subject, email, display_name, role, status, must_change_password)
       VALUES ('better-auth', $1, $2, $3, 'super_admin', 'active', true)`,
      [authUserId, ADMIN_EMAIL, ADMIN_NAME],
    );

    return res.status(201).json({
      success: true,
      account: { email: ADMIN_EMAIL, role: "super_admin", status: "active" },
      passwordMustBeChanged: true,
    });
  } catch {
    if (authUserId) {
      await pool.query('DELETE FROM auth."user" WHERE id=$1', [authUserId]).catch(() => undefined);
    }
    return res.status(500).json({ error: "admin_provisioning_failed" });
  }
}
