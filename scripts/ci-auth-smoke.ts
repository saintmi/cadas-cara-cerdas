import { randomUUID } from "node:crypto";
import { auth } from "../src/lib/auth";
import { pool } from "../src/lib/database";
import { buildStudentTechnicalEmail } from "../src/lib/student-identity";

const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;
if (!provisioningSecret) throw new Error("CADAS_PROVISIONING_SECRET is required.");

async function post(path: string, body: Record<string, unknown>, extraHeaders: Record<string, string> = {}) {
  return auth.handler(new Request(`${baseUrl}/api/auth${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: baseUrl,
      // CI calls Better Auth in-process, outside Vercel's edge proxy. Supply a
      // reserved documentation IP so the real rate limiter uses a deterministic
      // per-client bucket instead of logging the missing-forwarded-IP fallback.
      "x-forwarded-for": "203.0.113.10",
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  }));
}

const suffix = randomUUID().replaceAll("-", "").slice(0, 10);
const studentCode = `CI-${suffix.toUpperCase()}`;
const studentUsername = studentCode.toLowerCase();
const studentAppId = randomUUID();
const studentEmail = buildStudentTechnicalEmail(studentAppId);
const adultEmail = `ci-admin-${suffix}@example.test`;
const password = "CADAS-CI-Strong-Password-2026!";
let studentAuthId: string | undefined;
let adultAuthId: string | undefined;
let adultAppId: string | undefined;

try {
  const publicSignup = await post("/sign-up/email", {
    name: "Public Registration Must Fail",
    email: `public-${suffix}@example.test`,
    password,
  });
  if (publicSignup.ok) throw new Error("Public sign-up unexpectedly succeeded.");

  const studentSignup = await post(
    "/sign-up/email",
    { name: "CI Student", email: studentEmail, password, username: studentUsername },
    { "x-cadas-provisioning-key": provisioningSecret },
  );
  if (!studentSignup.ok) throw new Error(`Student provisioning auth failed: ${studentSignup.status} ${await studentSignup.text()}`);
  const studentPayload = await studentSignup.json() as { user: { id: string } };
  studentAuthId = studentPayload.user.id;
  await pool.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status,must_change_password)
     VALUES($1,'better-auth',$2,$3,'CI Student','student','active',true)`,
    [studentAppId, studentAuthId, studentEmail],
  );
  await pool.query(
    "INSERT INTO cadas.student_profiles(user_id,student_code,must_change_password) VALUES($1,$2,true)",
    [studentAppId, studentCode],
  );

  const adultSignup = await post(
    "/sign-up/email",
    { name: "CI Admin", email: adultEmail, password },
    { "x-cadas-provisioning-key": provisioningSecret },
  );
  if (!adultSignup.ok) throw new Error(`Adult provisioning auth failed: ${adultSignup.status} ${await adultSignup.text()}`);
  const adultPayload = await adultSignup.json() as { user: { id: string } };
  adultAuthId = adultPayload.user.id;
  adultAppId = randomUUID();
  await pool.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
     VALUES($1,'better-auth',$2,$3,'CI Admin','super_admin','active')`,
    [adultAppId, adultAuthId, adultEmail],
  );

  const studentLogin = await post("/sign-in/username", { username: studentUsername, password });
  if (!studentLogin.ok) throw new Error(`Student username login failed: ${studentLogin.status}`);

  const studentEmailLogin = await post("/sign-in/email", { email: studentEmail, password });
  if (studentEmailLogin.ok) throw new Error("Student technical email was incorrectly accepted as a login.");

  const adultLogin = await post("/sign-in/email", { email: adultEmail, password });
  if (!adultLogin.ok) throw new Error(`Adult email login failed: ${adultLogin.status}`);

  const adultUsernameLogin = await post("/sign-in/username", { username: "ciadmin", password });
  if (adultUsernameLogin.ok) throw new Error("Adult account unexpectedly authenticated through student username login.");

  console.log("AUTH SMOKE PASS: public sign-up blocked; student username-only; adult email-only.");
} finally {
  if (studentAppId) await pool.query("DELETE FROM cadas.student_profiles WHERE user_id=$1", [studentAppId]);
  if (studentAppId) await pool.query("DELETE FROM cadas.app_users WHERE id=$1", [studentAppId]);
  if (adultAppId) await pool.query("DELETE FROM cadas.app_users WHERE id=$1", [adultAppId]);
  if (studentAuthId) await pool.query('DELETE FROM auth."user" WHERE id=$1', [studentAuthId]);
  if (adultAuthId) await pool.query('DELETE FROM auth."user" WHERE id=$1', [adultAuthId]);
  await pool.end();
}
