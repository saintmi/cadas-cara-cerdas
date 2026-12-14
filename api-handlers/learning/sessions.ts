import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({ assignmentId: z.string().uuid() });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (actor.role !== "student") return res.status(403).json({ error: "student_only" });

  if (req.method === "GET") {
    return withActor(actor, async (client) => {
      const result = await client.query(
        `SELECT ls.*, a.title AS assignment_title
           FROM cadas.learning_sessions ls
           JOIN cadas.assignments a ON a.id=ls.assignment_id
          WHERE ls.student_user_id=$1
          ORDER BY ls.last_activity_at DESC
          LIMIT 100`,
        [actor.appUserId],
      );
      return res.status(200).json({ sessions: result.rows });
    });
  }

  if (req.method === "POST") {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
    return withActor(actor, async (client) => {
      const assignment = await client.query(
        `SELECT a.id, a.package_version_id
           FROM cadas.assignments a
           JOIN cadas.package_versions pv ON pv.id=a.package_version_id
           JOIN cadas.class_members cm ON cm.class_id=a.class_id
          WHERE a.id=$1 AND cm.student_user_id=$2 AND cm.left_at IS NULL
            AND a.status='available'
            AND pv.publication_status='published'
            AND (a.available_at IS NULL OR a.available_at <= now())
            AND (a.due_at IS NULL OR a.due_at >= now())
          LIMIT 1`,
        [parsed.data.assignmentId, actor.appUserId],
      );
      if (!assignment.rowCount) return res.status(404).json({ error: "assignment_not_available" });

      const existing = await client.query(
        `SELECT * FROM cadas.learning_sessions
          WHERE assignment_id=$1 AND student_user_id=$2
          FOR UPDATE`,
        [parsed.data.assignmentId, actor.appUserId],
      );
      if (existing.rowCount) {
        const prior = existing.rows[0];
        if (prior.status === "needs_teacher_review") {
          const reopened = await client.query(
            "UPDATE cadas.learning_sessions SET status='in_progress',last_activity_at=now() WHERE id=$1 RETURNING *",
            [prior.id],
          );
          return res.status(200).json({ session: reopened.rows[0], resumed: true, followUpRequired: true });
        }
        if (prior.status === "in_progress") {
          return res.status(200).json({ session: prior, resumed: true, followUpRequired: false, readOnly: false });
        }
        if (prior.status === "submitted") {
          return res.status(200).json({ session: prior, resumed: true, followUpRequired: false, readOnly: true });
        }
        return res.status(409).json({ error: "assignment_already_submitted", sessionId: prior.id });
      }

      const created = await client.query(
        `INSERT INTO cadas.learning_sessions
           (assignment_id, student_user_id, package_version_id, status)
         VALUES ($1,$2,$3,'in_progress')
         ON CONFLICT (assignment_id,student_user_id) DO NOTHING
         RETURNING *`,
        [parsed.data.assignmentId, actor.appUserId, assignment.rows[0].package_version_id],
      );
      if (created.rowCount) return res.status(201).json({ session: created.rows[0], resumed: false });

      const concurrent = await client.query(
        "SELECT * FROM cadas.learning_sessions WHERE assignment_id=$1 AND student_user_id=$2",
        [parsed.data.assignmentId, actor.appUserId],
      );
      if (!concurrent.rowCount) return res.status(409).json({ error: "session_creation_conflict" });
      return res.status(200).json({
        session: concurrent.rows[0], resumed: true,
        followUpRequired: concurrent.rows[0].status === "needs_teacher_review",
        readOnly: concurrent.rows[0].status === "submitted",
      });
    });
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "method_not_allowed" });
}
