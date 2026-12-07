import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../src/lib/server-auth.js";

const schema = z.object({
  code: z.string().trim().min(2).max(80).regex(/^[A-Za-z0-9._-]+$/),
  name: z.string().trim().min(2).max(180),
  subjectId: z.string().uuid(),
  academicLevelId: z.string().uuid().nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    if (!["super_admin", "admin", "academic", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    return withActor(actor, async (client) => {
      const result = await client.query(
        `SELECT co.id,co.code,co.name,co.description,co.subject_id,co.academic_level_id,
                s.name AS subject_name,al.education_level,al.grade
           FROM cadas.competencies co
           JOIN cadas.subjects s ON s.id=co.subject_id
           LEFT JOIN cadas.academic_levels al ON al.id=co.academic_level_id
          ORDER BY s.name,al.education_level,al.grade,co.code`,
        [],
      );
      return res.status(200).json({ competencies: result.rows });
    });

  if (req.method === "POST") {
    if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
    try {
      return await withActor(actor, async (client) => {
        const result = await client.query(
          `INSERT INTO cadas.competencies(code,name,subject_id,academic_level_id,parent_id,description)
           VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
          [parsed.data.code,parsed.data.name,parsed.data.subjectId,parsed.data.academicLevelId ?? null,parsed.data.parentId ?? null,parsed.data.description ?? null],
        );
        await client.query(
          `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
           VALUES($1,'competency.created','competency',$2,$3::jsonb)`,
          [actor.appUserId,result.rows[0].id,JSON.stringify({code:parsed.data.code})],
        );
        return res.status(201).json({ competency: result.rows[0] });
        return res.status(201).json({ competency: result.rows[0] });
      });
    } catch (error) {
      const message=error instanceof Error?error.message:"";
      if (/unique|duplicate/i.test(message)) return res.status(409).json({error:"competency_code_exists"});
      return res.status(400).json({error:"competency_creation_failed"});
    }
  }

  res.setHeader("Allow","GET, POST");
  return res.status(405).json({error:"method_not_allowed"});
}
