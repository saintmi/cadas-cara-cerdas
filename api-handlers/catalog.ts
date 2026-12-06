import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { pool } from "../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin", "academic", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });

  const [subjects, programs, levels, academicRole] = await Promise.all([
    pool.query("SELECT id,code,name FROM cadas.subjects WHERE is_active=true ORDER BY name"),
    pool.query("SELECT id,code,name,program_type FROM cadas.programs WHERE is_active=true ORDER BY name"),
    pool.query("SELECT id,education_level,grade FROM cadas.academic_levels ORDER BY education_level,grade"),
    pool.query("SELECT EXISTS(SELECT 1 FROM cadas.schema_migrations WHERE version='0008_academic_dashboard_role') AS enabled"),
  ]);
  return res.status(200).json({
    subjects: subjects.rows,
    programs: programs.rows,
    academicLevels: levels.rows,
    features: { academicRole: Boolean(academicRole.rows[0]?.enabled) },
  });
}
