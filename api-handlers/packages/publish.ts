import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const schema = z.object({ packageVersionId: z.string().uuid() });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });

  return withActor(actor, async (client) => {
      const result = await client.query(
        `UPDATE cadas.package_versions
            SET publication_status='published', published_at=now()
          WHERE id=$1
            AND publication_status='approved'
            AND content_uri IS NOT NULL
            AND content_sha256 ~ '^[a-fA-F0-9]{64}$'
          RETURNING *`,
        [parsed.data.packageVersionId],
      );
      if (!result.rowCount) return res.status(409).json({ error: "package_not_publishable" });
      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'package.published','package_version',$2,'{}'::jsonb)`,
        [actor.appUserId, parsed.data.packageVersionId],
      );
      return res.status(200).json({ version: result.rows[0] });
  });
}
