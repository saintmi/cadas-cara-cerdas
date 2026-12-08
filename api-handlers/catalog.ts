import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { withActor } from "../src/lib/app-db.js";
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

  return withActor(actor, async (client) => {
    const [subjects, programs, levels] = await Promise.all([
      client.query("SELECT id,code,name FROM cadas.subjects WHERE is_active=true ORDER BY name"),
      client.query("SELECT id,code,name,program_type FROM cadas.programs WHERE is_active=true ORDER BY name"),
      client.query("SELECT id,education_level,grade FROM cadas.academic_levels ORDER BY education_level,grade"),
    ]);
    return res.status(200).json({
      subjects: subjects.rows,
      programs: programs.rows,
      academicLevels: levels.rows,
      // Migration 0008 is a required part of the current schema contract; do not query
      // the privileged migration ledger from a request-scoped catalog endpoint.
      features: { academicRole: true },
    });
  });
}
