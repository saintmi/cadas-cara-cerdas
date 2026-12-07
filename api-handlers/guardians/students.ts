import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (actor.role !== "guardian" && !["super_admin", "admin"].includes(actor.role)) {
    return res.status(403).json({ error: "forbidden" });
  }

  return withActor(actor, async (client) => {
    if (actor.role === "guardian") {
      const result = await client.query(
        `SELECT au.id, au.display_name, sp.student_code, gs.relationship,
                c.id AS class_id, c.name AS class_name, s.name AS subject_name
           FROM cadas.guardian_students gs
           JOIN cadas.student_profiles sp ON sp.user_id=gs.student_user_id
           JOIN cadas.app_users au ON au.id=sp.user_id AND au.status='active'
           LEFT JOIN cadas.class_members cm ON cm.student_user_id=sp.user_id AND cm.left_at IS NULL
           LEFT JOIN cadas.classes c ON c.id=cm.class_id
           LEFT JOIN cadas.subjects s ON s.id=c.subject_id
          WHERE gs.guardian_user_id=$1
          ORDER BY au.display_name, c.name`,
        [actor.appUserId],
      );
      return res.status(200).json({ children: result.rows });
    }

    const result = await client.query(
      `SELECT gs.*, gu.display_name AS guardian_name, su.display_name AS student_name,
              sp.student_code
         FROM cadas.guardian_students gs
         JOIN cadas.app_users gu ON gu.id=gs.guardian_user_id
         JOIN cadas.app_users su ON su.id=gs.student_user_id
         JOIN cadas.student_profiles sp ON sp.user_id=gs.student_user_id
        ORDER BY gu.display_name, su.display_name`,
      [],
    );
    return res.status(200).json({ relationships: result.rows });
  });
}
