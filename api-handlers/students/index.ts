import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { auth, pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { buildStudentTechnicalEmail } from "../../src/lib/student-identity.js";

const inputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  studentCode: z.string().trim().min(4).max(32).regex(/^[A-Za-z0-9-]+$/),
  classId: z.string().uuid(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    if (!["super_admin", "admin", "academic", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    const result = actor.role === "teacher"
      ? await pool.query(
          `SELECT DISTINCT au.id, au.display_name, sp.student_code, c.id AS class_id, c.name AS class_name
             FROM cadas.student_profiles sp
             JOIN cadas.app_users au ON au.id=sp.user_id
             JOIN cadas.class_members cm ON cm.student_user_id=sp.user_id AND cm.left_at IS NULL
             JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
             JOIN cadas.classes c ON c.id=cm.class_id
            WHERE ct.teacher_user_id=$1 AND au.status='active'
            ORDER BY au.display_name`,
          [actor.appUserId],
        )
      : await pool.query(
          `SELECT au.id, au.display_name, sp.student_code, au.status
             FROM cadas.student_profiles sp
             JOIN cadas.app_users au ON au.id=sp.user_id
            WHERE au.status='active' ORDER BY au.display_name`,
          [],
        );
    return res.status(200).json({ students: result.rows });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const parsed = inputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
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
    [classId, actor.role, actor.appUserId],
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
  const email = buildStudentTechnicalEmail(internalId, process.env.CADAS_STUDENT_EMAIL_DOMAIN ?? "accounts.lescadas.site");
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
        [actor.appUserId, appUserId, JSON.stringify({ classId, studentCode, username })],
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
