import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({
  classId: z.string().uuid(),
  packageVersionId: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  availableAt: z.iso.datetime().nullable().optional(),
  dueAt: z.iso.datetime().nullable().optional(),
}).refine((v) => !v.availableAt || !v.dueAt || new Date(v.dueAt) >= new Date(v.availableAt), {
  message: "dueAt must not precede availableAt",
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    if (!["student", "guardian", "teacher", "admin", "super_admin", "academic"].includes(actor.role)) {
      return res.status(403).json({ error: "forbidden" });
    }
    return withActor(actor, async (client) => {
      let result;
      if (actor.role === "student") {
        result = await client.query(
          `SELECT a.*, pv.version, pv.package_type, lp.title AS package_title
             FROM cadas.assignments a
             JOIN cadas.class_members cm ON cm.class_id=a.class_id
             JOIN cadas.package_versions pv ON pv.id=a.package_version_id
             JOIN cadas.learning_packages lp ON lp.id=pv.package_id
            WHERE cm.student_user_id=$1 AND cm.left_at IS NULL
              AND a.status='available'
              AND pv.publication_status='published'
              AND (a.available_at IS NULL OR a.available_at <= now())
              AND (a.due_at IS NULL OR a.due_at >= now())
            ORDER BY a.available_at NULLS FIRST, a.created_at DESC`,
          [actor.appUserId],
        );
      } else if (actor.role === "guardian") {
        result = await client.query(
          `SELECT a.*, pv.version, pv.package_type, lp.title AS package_title,
                  su.display_name AS student_name, ls.status AS session_status,
                  COUNT(ans.id)::int AS answer_count
             FROM cadas.guardian_students gs
             JOIN cadas.class_members cm ON cm.student_user_id=gs.student_user_id AND cm.left_at IS NULL
             JOIN cadas.assignments a ON a.class_id=cm.class_id
             JOIN cadas.package_versions pv ON pv.id=a.package_version_id
             JOIN cadas.learning_packages lp ON lp.id=pv.package_id
             JOIN cadas.app_users su ON su.id=gs.student_user_id
             LEFT JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id AND ls.student_user_id=gs.student_user_id
             LEFT JOIN cadas.answer_submissions ans ON ans.session_id=ls.id
            WHERE gs.guardian_user_id=$1 AND a.status NOT IN ('cancelled')
            GROUP BY a.id,pv.version,pv.package_type,lp.title,su.display_name,ls.status
            ORDER BY a.due_at NULLS LAST,a.created_at DESC`,
          [actor.appUserId],
        );
      } else if (actor.role === "teacher") {
        result = await client.query(
          `SELECT a.*, pv.version, pv.package_type, lp.title AS package_title
             FROM cadas.assignments a
             JOIN cadas.class_teachers ct ON ct.class_id=a.class_id
             JOIN cadas.package_versions pv ON pv.id=a.package_version_id
             JOIN cadas.learning_packages lp ON lp.id=pv.package_id
            WHERE ct.teacher_user_id=$1
            ORDER BY a.created_at DESC`,
          [actor.appUserId],
        );
      } else {
        result = await client.query(
          `SELECT a.*, pv.version, pv.package_type, lp.title AS package_title
             FROM cadas.assignments a
             JOIN cadas.package_versions pv ON pv.id=a.package_version_id
             JOIN cadas.learning_packages lp ON lp.id=pv.package_id
            ORDER BY a.created_at DESC`,
          [],
        );
      }
      return res.status(200).json({ assignments: result.rows });
    });
  }

  if (req.method === "POST") {
    if (!["super_admin", "admin", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
    const { classId, packageVersionId, title, availableAt, dueAt } = parsed.data;
    try {
      return await withActor(actor, async (client) => {
        const access = await client.query(
          `SELECT c.id
             FROM cadas.classes c
            WHERE c.id=$1 AND c.status='active'
              AND ($2 IN ('super_admin','admin') OR EXISTS (
                SELECT 1 FROM cadas.class_teachers ct
                 WHERE ct.class_id=c.id AND ct.teacher_user_id=$3
              ))
            LIMIT 1`,
          [classId, actor.role, actor.appUserId],
        );
        if (!access.rowCount) return res.status(403).json({ error: "class_access_denied" });

        const version = await client.query(
          "SELECT id FROM cadas.package_versions WHERE id=$1 AND publication_status='published' LIMIT 1",
          [packageVersionId],
        );
        if (!version.rowCount) return res.status(409).json({ error: "package_not_published" });

        const result = await client.query(
          `INSERT INTO cadas.assignments
             (class_id, package_version_id, title, available_at, due_at, status, created_by)
           VALUES ($1,$2,$3,$4,$5,'available',$6) RETURNING *`,
          [classId, packageVersionId, title, availableAt ?? null, dueAt ?? null, actor.appUserId],
        );
        await client.query(
          `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
           VALUES($1,'assignment.created','assignment',$2,$3::jsonb)`,
          [actor.appUserId, result.rows[0].id, JSON.stringify({ classId, packageVersionId })],
        );
        return res.status(201).json({ assignment: result.rows[0] });
      });
    } catch {
      return res.status(500).json({ error: "assignment_creation_failed" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "method_not_allowed" });
}
