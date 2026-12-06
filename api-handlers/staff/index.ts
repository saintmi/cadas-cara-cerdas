import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { auth, pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  role: z.enum(["admin", "academic", "teacher", "guardian"]),
  employeeCode: z.string().trim().min(2).max(40).optional(),
  phone: z.string().trim().max(30).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });

  if (req.method === "GET") {
    const result = await pool.query(
      `SELECT id, display_name, email, role, status, created_at
         FROM cadas.app_users
        WHERE role IN ('super_admin','admin','academic','teacher','guardian')
        ORDER BY role, display_name`,
      [],
    );
    return res.status(200).json({ accounts: result.rows });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  if (parsed.data.role === "academic") {
    const feature = await pool.query(
      "SELECT EXISTS(SELECT 1 FROM cadas.schema_migrations WHERE version='0008_academic_dashboard_role') AS enabled",
    );
    if (!feature.rows[0]?.enabled) return res.status(409).json({ error: "academic_role_migration_required" });
  }
  if (["admin", "academic"].includes(parsed.data.role) && actor.role !== "super_admin") {
    return res.status(403).json({ error: "only_super_admin_can_create_privileged_staff" });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await pool.query(
    "SELECT 1 FROM cadas.app_users WHERE lower(email)=lower($1) LIMIT 1",
    [email],
  );
  if (existing.rowCount) return res.status(409).json({ error: "email_already_registered" });

  const temporaryPassword = randomBytes(12).toString("base64url");
  const secret = process.env.CADAS_PROVISIONING_SECRET;
  if (!secret) return res.status(503).json({ error: "provisioning_unavailable" });

  let authUserId: string | undefined;
  try {
    const created = await auth.api.signUpEmail({
      headers: new Headers({ "x-cadas-provisioning-key": secret }),
      body: { name: parsed.data.name, email, password: temporaryPassword },
    });
    authUserId = created.user.id;

    const client = await pool.connect();
    let appUserId: string;
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        `INSERT INTO cadas.app_users
           (auth_provider, auth_subject, email, display_name, role, status, must_change_password)
         VALUES ('better-auth',$1,$2,$3,$4,'active',true) RETURNING id`,
        [authUserId, email, parsed.data.name, parsed.data.role],
      );
      appUserId = inserted.rows[0].id as string;

      if (parsed.data.role === "teacher") {
        await client.query(
          "INSERT INTO cadas.teacher_profiles(user_id, employee_code) VALUES($1,$2)",
          [appUserId, parsed.data.employeeCode ?? null],
        );
      } else if (parsed.data.role === "guardian") {
        await client.query(
          "INSERT INTO cadas.guardian_profiles(user_id, phone) VALUES($1,$2)",
          [appUserId, parsed.data.phone ?? null],
        );
      } else if (parsed.data.role === "academic") {
        await client.query(
          "INSERT INTO cadas.academic_profiles(user_id, employee_code) VALUES($1,$2)",
          [appUserId, parsed.data.employeeCode ?? null],
        );
      }

      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'account.staff_created','app_user',$2,$3::jsonb)`,
        [actor.appUserId, appUserId, JSON.stringify({ role: parsed.data.role, email })],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return res.status(201).json({
      account: { id: appUserId, name: parsed.data.name, email, role: parsed.data.role },
      initialPassword: temporaryPassword,
      passwordMustBeChanged: true,
      note: "Password awal hanya ditampilkan sekali. Sampaikan melalui saluran aman.",
    });
  } catch (error) {
    if (authUserId) {
      await pool.query('DELETE FROM auth."user" WHERE id=$1', [authUserId]).catch(() => undefined);
    }
    const message = error instanceof Error ? error.message : "";
    if (/unique|duplicate/i.test(message)) return res.status(409).json({ error: "account_identifier_exists" });
    return res.status(500).json({ error: "account_provisioning_failed" });
  }
}
