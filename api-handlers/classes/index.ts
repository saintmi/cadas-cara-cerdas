import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const createSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Za-z0-9_-]+$/),
  name: z.string().trim().min(2).max(120),
  programId: z.string().uuid(),
  subjectId: z.string().uuid(),
  academicLevelId: z.string().uuid(),
  academicTermId: z.string().uuid().nullable().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    return withActor(actor, async (client) => {
      let query: string;
      let params: unknown[];
      if (actor.role === "super_admin" || actor.role === "admin" || actor.role === "academic") {
        query = `SELECT c.*, s.name AS subject_name, p.name AS program_name
                   FROM cadas.classes c
                   JOIN cadas.subjects s ON s.id=c.subject_id
                   JOIN cadas.programs p ON p.id=c.program_id
                  ORDER BY c.created_at DESC`;
        params = [];
      } else if (actor.role === "teacher") {
        query = `SELECT c.*, s.name AS subject_name, p.name AS program_name
                   FROM cadas.classes c
                   JOIN cadas.subjects s ON s.id=c.subject_id
                   JOIN cadas.programs p ON p.id=c.program_id
                   JOIN cadas.class_teachers ct ON ct.class_id=c.id
                  WHERE ct.teacher_user_id=$1
                  ORDER BY c.created_at DESC`;
        params = [actor.appUserId];
      } else if (actor.role === "student") {
        query = `SELECT c.*, s.name AS subject_name, p.name AS program_name
                   FROM cadas.classes c
                   JOIN cadas.subjects s ON s.id=c.subject_id
                   JOIN cadas.programs p ON p.id=c.program_id
                   JOIN cadas.class_members cm ON cm.class_id=c.id
                  WHERE cm.student_user_id=$1 AND cm.left_at IS NULL
                  ORDER BY c.created_at DESC`;
        params = [actor.appUserId];
      } else {
        return res.status(403).json({ error: "forbidden" });
      }
      const result = await client.query(query, params);
      return res.status(200).json({ classes: result.rows });
    });
  }

  if (req.method === "POST") {
    if (!["super_admin", "admin"].includes(actor.role)) {
      return res.status(403).json({ error: "forbidden" });
    }
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });

    const { code, name, programId, subjectId, academicLevelId, academicTermId } = parsed.data;
    try {
      return await withActor(actor, async (client) => {
        const result = await client.query(
          `INSERT INTO cadas.classes
             (code, name, program_id, subject_id, academic_level_id, academic_term_id, status)
           VALUES ($1,$2,$3,$4,$5,$6,'active')
           RETURNING *`,
          [code, name, programId, subjectId, academicLevelId, academicTermId ?? null],
        );
        await client.query(
          `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
           VALUES($1,'class.created','class',$2,$3::jsonb)`,
          [actor.appUserId, result.rows[0].id, JSON.stringify({ code, name })],
        );
        return res.status(201).json({ class: result.rows[0] });
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/unique|duplicate/i.test(message)) return res.status(409).json({ error: "class_code_exists" });
      return res.status(400).json({ error: "class_creation_failed" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "method_not_allowed" });
}
