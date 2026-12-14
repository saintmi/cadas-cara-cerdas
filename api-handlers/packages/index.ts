import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { createHash } from "node:crypto";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { isAllowedLearningContentUri } from "../../src/lib/learning-bridge.js";
import { extractCanonicalManifestFromHtml, validateCanonicalManifest } from "../../src/lib/learning-contract.js";

const packageTypes = ["core_learning", "game_practice", "teacher_test", "mastery", "reinforcement_bridge"] as const;
const schema = z.object({
  packageCode: z.string().trim().min(3).max(80).regex(/^[A-Za-z0-9_-]+$/),
  subjectId: z.string().uuid(),
  academicLevelId: z.string().uuid(),
  title: z.string().trim().min(2).max(180),
  version: z.string().trim().min(1).max(32),
  packageType: z.enum(packageTypes),
  contentUri: z.string().url().refine(isAllowedLearningContentUri),
  contentSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  competencyIds: z.array(z.string().uuid()).min(1).max(100),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  if (req.method === "GET") {
    if (actor.role === "student") {
      const result = await withActor(actor, (client) => client.query(
        `SELECT DISTINCT lp.*, pv.id AS package_version_id, pv.version, pv.package_type, pv.publication_status
           FROM cadas.assignments a
           JOIN cadas.class_members cm ON cm.class_id=a.class_id
           JOIN cadas.package_versions pv ON pv.id=a.package_version_id
           JOIN cadas.learning_packages lp ON lp.id=pv.package_id
          WHERE cm.student_user_id=$1 AND cm.left_at IS NULL
            AND a.status='available'
            AND (a.available_at IS NULL OR a.available_at <= now())
            AND (a.due_at IS NULL OR a.due_at >= now())
            AND pv.publication_status='published'
          ORDER BY lp.title`,
        [actor.appUserId],
      ));
      return res.status(200).json({ packages: result.rows });
    }
    if (!["super_admin", "admin", "academic", "teacher"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    const result = await withActor(actor, (client) => client.query(
      `SELECT lp.*, pv.id AS package_version_id, pv.version, pv.package_type, pv.publication_status
         FROM cadas.learning_packages lp
         LEFT JOIN cadas.package_versions pv ON pv.package_id=lp.id
        ORDER BY lp.created_at DESC, pv.created_at DESC`,
      [],
    ));
    return res.status(200).json({ packages: result.rows });
  }

  if (req.method === "POST") {
    if (!["super_admin", "admin"].includes(actor.role)) return res.status(403).json({ error: "forbidden" });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
    let uploadedHtml: string;
    try {
      const response = await fetch(parsed.data.contentUri, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok || !(response.headers.get("content-type") ?? "").toLowerCase().includes("text/html")) {
        return res.status(422).json({ error: "uploaded_html_unavailable_or_invalid_content_type" });
      }
      uploadedHtml = await response.text();
    } catch {
      return res.status(422).json({ error: "uploaded_html_unavailable" });
    }
    if (Buffer.byteLength(uploadedHtml, "utf8") > 4_000_000) return res.status(413).json({ error: "uploaded_html_too_large" });
    const actualHash = createHash("sha256").update(uploadedHtml, "utf8").digest("hex");
    if (actualHash.toLowerCase() !== parsed.data.contentSha256.toLowerCase()) {
      return res.status(422).json({ error: "uploaded_html_hash_mismatch" });
    }
    const extracted = extractCanonicalManifestFromHtml(uploadedHtml);
    if ("error" in extracted) return res.status(422).json({ error: extracted.error });
    const manifest = validateCanonicalManifest(extracted.manifest);
    if (!manifest.success ||
        manifest.data.packageCode !== parsed.data.packageCode ||
        manifest.data.version !== parsed.data.version ||
        manifest.data.packageType !== parsed.data.packageType) {
      return res.status(422).json({ error: "canonical_manifest_mismatch_or_private_answer_key" });
    }
    try {
      const result = await withActor(actor, async (client) => {
      const competencyRows = await client.query(
        `SELECT id::text AS id,code
           FROM cadas.competencies
          WHERE (id::text = ANY($1::text[]) OR code = ANY($1::text[]))
            AND subject_id=$2
            AND (academic_level_id IS NULL OR academic_level_id=$3)`,
        [manifest.data.competencies, parsed.data.subjectId, parsed.data.academicLevelId],
      );
      const competencyLookup = new Map<string,string>();
      for (const row of competencyRows.rows) {
        competencyLookup.set(row.id, row.id);
        competencyLookup.set(row.code, row.id);
      }
      const resolvedCompetencyIds = manifest.data.competencies.map(value => competencyLookup.get(value));
      const selectedCompetencies = [...parsed.data.competencyIds].sort();
      const resolvedSorted = resolvedCompetencyIds.filter((value): value is string => Boolean(value)).sort();
      if (resolvedSorted.length !== manifest.data.competencies.length ||
          new Set(resolvedSorted).size !== resolvedSorted.length ||
          resolvedSorted.length !== selectedCompetencies.length ||
          resolvedSorted.some((id,index) => id !== selectedCompetencies[index])) {
        return { invalidCompetencyMapping: true as const };
      }
      const normalizedManifest = { ...manifest.data, competencies: resolvedSorted };
      const existingPackage = await client.query(
        "SELECT * FROM cadas.learning_packages WHERE package_code=$1 FOR UPDATE",
        [parsed.data.packageCode],
      );
      let packageRow;
      if (existingPackage.rowCount) {
        packageRow = existingPackage.rows[0];
        if (
          packageRow.subject_id !== parsed.data.subjectId ||
          packageRow.academic_level_id !== parsed.data.academicLevelId ||
          packageRow.title !== parsed.data.title
        ) {
          throw new Error("package_metadata_mismatch");
        }
      } else {
        const packageResult = await client.query(
          `INSERT INTO cadas.learning_packages(package_code,subject_id,academic_level_id,title)
           VALUES($1,$2,$3,$4) RETURNING *`,
          [parsed.data.packageCode, parsed.data.subjectId, parsed.data.academicLevelId, parsed.data.title],
        );
        packageRow = packageResult.rows[0];
      }
      const versionResult = await client.query(
        `INSERT INTO cadas.package_versions
           (package_id,version,package_type,manifest,content_uri,content_sha256,publication_status)
         VALUES($1,$2,$3,$4::jsonb,$5,$6,'draft') RETURNING *`,
        [packageRow.id, parsed.data.version, parsed.data.packageType,
         JSON.stringify(normalizedManifest), parsed.data.contentUri, parsed.data.contentSha256],
      );
      for (const competencyId of parsed.data.competencyIds) {
        await client.query(
          `INSERT INTO cadas.package_competencies(package_version_id,competency_id)
           VALUES($1,$2) ON CONFLICT DO NOTHING`,
          [versionResult.rows[0].id, competencyId],
        );
      }
      await client.query(
        `INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata)
         VALUES($1,'package.version_created','package_version',$2,$3::jsonb)`,
        [actor.appUserId, versionResult.rows[0].id, JSON.stringify({ packageCode: parsed.data.packageCode, version: parsed.data.version, competencyIds: parsed.data.competencyIds })],
      );
      return { invalidCompetencyMapping: false as const, package: packageRow, version: versionResult.rows[0] };
      });
      if (result.invalidCompetencyMapping) {
        return res.status(422).json({ error: "manifest_competency_mapping_mismatch" });
      }
      return res.status(201).json({ package: result.package, version: result.version });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/unique|duplicate/i.test(message)) return res.status(409).json({ error: "package_or_version_exists" });
      return res.status(400).json({ error: "package_creation_failed" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "method_not_allowed" });
}
