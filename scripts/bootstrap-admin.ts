import { auth } from "../src/lib/auth";
import { pool } from "../src/lib/database";

const email = process.env.CADAS_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.CADAS_BOOTSTRAP_ADMIN_PASSWORD;
const name = process.env.CADAS_BOOTSTRAP_ADMIN_NAME?.trim();
const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;

if (!email || !password || !name || !provisioningSecret) {
  throw new Error(
    "Set CADAS_BOOTSTRAP_ADMIN_EMAIL, CADAS_BOOTSTRAP_ADMIN_PASSWORD, CADAS_BOOTSTRAP_ADMIN_NAME, and CADAS_PROVISIONING_SECRET.",
  );
}
if (password.length < 12) {
  throw new Error("Bootstrap admin password must be at least 12 characters.");
}

try {
  const existing = await pool.query(
    "SELECT id FROM cadas.app_users WHERE lower(email) = lower($1) LIMIT 1",
    [email],
  );
  if (existing.rowCount) {
    console.log("A CADAS account with this email already exists. No changes made.");
  } else {
    const authUser = await pool.query(
      'SELECT id FROM auth."user" WHERE lower(email)=lower($1) LIMIT 1',
      [email],
    );
    let authSubject: string;
    if (authUser.rowCount) {
      authSubject = authUser.rows[0].id as string;
    } else {
      const created = await auth.api.signUpEmail({
        headers: new Headers({ "x-cadas-provisioning-key": provisioningSecret }),
        body: { email, password, name },
      });
      authSubject = created.user.id;
    }
    await pool.query(
      `INSERT INTO cadas.app_users
         (auth_provider, auth_subject, email, display_name, role, status, must_change_password)
       VALUES ('better-auth', $1, $2, $3, 'super_admin', 'active', true)`,
      [authSubject, email, name],
    );
    console.log("Initial CADAS super admin created. Keep the password in a secure password manager.");
  }
} finally {
  await pool.end();
}
