import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { validateCanonicalManifest } from "../../src/lib/learning-contract.js";

const schema = z.object({
  packageVersionId: z.string().uuid(),
  action: z.enum(["submit_for_review", "approve"]),
});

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
  if (parsed.data.action === "approve" && actor.role !== "super_admin") {
    return res.status(403).json({ error: "owner_approval_required" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const from = parsed.data.action === "submit_for_review" ? "draft" : "review";
    const to = parsed.data.action === "submit_for_review" ? "review" : "approved";
    const candidate = await client.query(
      `SELECT pv.manifest,pv.version,pv.package_type,pv.package_id,lp.package_code,
              COALESCE(array_agg(pc.competency_id) FILTER (WHERE pc.competency_id IS NOT NULL),ARRAY[]::uuid[]) AS competency_ids
         FROM cadas.package_versions pv
         JOIN cadas.learning_packages lp ON lp.id=pv.package_id
         LEFT JOIN cadas.package_competencies pc ON pc.package_version_id=pv.id
        WHERE pv.id=$1 AND pv.publication_status=$2
        GROUP BY pv.id,lp.package_code
        FOR UPDATE OF pv`,
      [parsed.data.packageVersionId, from],
    );
    if (!candidate.rowCount) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "package_transition_not_allowed" });
    }
    const manifest = validateCanonicalManifest(candidate.rows[0].manifest);
    const expectedCompetencies = [...candidate.rows[0].competency_ids].map(String).sort();
    const manifestCompetencies = manifest.success ? [...manifest.data.competencies].sort() : [];
    if (!manifest.success ||
        manifest.data.packageCode !== candidate.rows[0].package_code ||
        manifest.data.version !== candidate.rows[0].version ||
        manifest.data.packageType !== candidate.rows[0].package_type ||
        JSON.stringify(expectedCompetencies) !== JSON.stringify(manifestCompetencies)) {
      await client.query("ROLLBACK");
      return res.status(422).json({ error: "canonical_manifest_invalid_or_mismatched" });
    }
    const result = await client.query(
      `UPDATE cadas.package_versions
          SET publication_status=$3
        WHERE id=$1 AND publication_status=$2
          AND content_uri IS NOT NULL
          AND content_sha256 ~ '^[a-fA-F0-9]{64}$'
        RETURNING id,package_id,version,package_type,publication_status,content_uri,content_sha256`,
      [parsed.data.packageVersionId, from, to],
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "package_transition_not_allowed_or_incomplete" });
    }
    await client.query(
      `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
       VALUES($1,$2,'package_version',$3,$4::jsonb)`,
      [actor.appUserId, parsed.data.action === "approve" ? "package.approved" : "package.submitted_for_review",
       parsed.data.packageVersionId, JSON.stringify({ from, to })],
    );
    await client.query("COMMIT");
    return res.status(200).json({ version: result.rows[0] });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return res.status(500).json({ error: "package_review_transition_failed" });
  } finally {
    client.release();
  }
}
