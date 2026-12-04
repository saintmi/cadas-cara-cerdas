import type { VercelRequest, VercelResponse } from "@vercel/node";
import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { auth, pool } from "../../src/lib/auth";
import { buildStudentTechnicalEmail } from "../../src/lib/student-identity";

const inputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  studentCode: z.string().trim().min(4).max(32).regex(/^[A-Za-z0-9-]+$/),
  classId: z.string().uuid(),
});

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
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const parsed = inputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
  }

  const session = await auth.api.getSession({ headers: requestHeaders(req) });
  if (!session) return res.status(401).json({ error: "unauthorized" });

  const actorResult = await pool.query(
    "SELECT id, role, status FROM cadas.app_users WHERE auth_provider = $1 AND auth_subject = $2 LIMIT 1",
    ["better-auth", session.user.id],
  );
  const actor = actorResult.rows[0] as { id: string; role: string; status: string } | undefined;
  if (!actor || actor.status !== "active" || !["super_admin", "admin", "teacher"].includes(actor.role)) {
    return res.status(403).json({ error: "forbidden" });
  }

  const { name, studentCode, classId } = parsed.data;
  const username = studentCode.toLowerCase();
  const classAccess = await pool.query(
    `SELECT c.id
       FROM cadas.classes c
      WHERE c.id = $1
        AND c.status = 'active'
        AND (
          $2 IN ('super_admin', 'admin')
          OR EXISTS (
            SELECT 1 FROM cadas.class_teachers ct
             WHERE ct.class_id = c.id AND ct.teacher_user_id = $3
          )
        )
      LIMIT 1`,
    [classId, actor.role, actor.id],
  );
  if (classAccess.rowCount !== 1) {
    return res.status(403).json({ error: "class_access_denied" });
  }

  const duplicate = await pool.query(
    "SELECT 1 FROM cadas.student_profiles WHERE lower(student_code) = lower($1) LIMIT 1",
    [studentCode],
  );
  if (duplicate.rowCount) return res.status(409).json({ error: "student_code_exists" });

  const internalId = randomUUID();
  const email = buildStudentTechnicalEmail(internalId);
  const temporaryPassword = randomBytes(12).toString("base64url");
  const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;
  if (!provisioningSecret) return res.status(503).json({ error: "provisioning_unavailable" });

  let authUserId: string | undefined;
  try {
    const created = await auth.api.signUpEmail({
      headers: new Headers({ "x-cadas-provisioning-key": provisioningSecret }),
      body: {
        name,
        email,
        password: temporaryPassword,
        username,
      },
    });
    authUserId = created.user.id;

    const client = await pool.connect();
    let appUserId: string;
    try {
      await client.query("BEGIN");
      const appUser = await client.query(
        `INSERT INTO cadas.app_users
           (id, auth_provider, auth_subject, email, display_name, role, status, must_change_password)
         VALUES ($1, 'better-auth', $2, $3, $4, 'student', 'active', true)
         RETURNING id`,
        [internalId, authUserId, email, name],
      );
      appUserId = appUser.rows[0].id as string;
      await client.query(
        "INSERT INTO cadas.student_profiles (user_id, student_code, must_change_password) VALUES ($1, $2, true)",
        [appUserId, studentCode],
      );
      await client.query(
        "INSERT INTO cadas.class_members (class_id, student_user_id) VALUES ($1, $2)",
        [classId, appUserId],
      );
      await client.query(
        `INSERT INTO cadas.audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
         VALUES ($1, 'student.account_created', 'student', $2, $3::jsonb)`,
        [actor.id, appUserId, JSON.stringify({ classId, studentCode, username })],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return res.status(201).json({
      student: { id: appUserId, name, studentCode, username, classId },
      initialPassword: temporaryPassword,
      passwordMustBeChanged: true,
      note: "Password awal ditampilkan sekali. Sampaikan secara aman kepada siswa/orang tua.",
    });
  } catch (error) {
    if (authUserId) {
      await pool.query('DELETE FROM auth."user" WHERE id = $1', [authUserId]).catch(() => undefined);
    }
    const message = error instanceof Error ? error.message : "unknown";
    if (/unique|duplicate/i.test(message)) return res.status(409).json({ error: "account_identifier_exists" });
    return res.status(500).json({ error: "student_provisioning_failed" });
  }
}
