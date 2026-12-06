import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { createHash } from "node:crypto";
import { put } from "@vercel/blob";
import { z } from "zod";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { packageTypeSchema, validateCanonicalManifest } from "../../src/lib/learning-contract.js";

const schema = z.object({
  packageCode: z.string().trim().min(3).max(80).regex(/^[A-Za-z0-9_-]+$/),
  version: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9._-]+$/),
  packageType: packageTypeSchema,
  html: z.string().min(20).max(4_000_000),
});

export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };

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
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  const lowerHtml = parsed.data.html.toLowerCase();
  const doubleMarker = 'id="cadas-manifest"';
  const singleMarker = "id='cadas-manifest'";
  const doubleIndex = lowerHtml.indexOf(doubleMarker);
  const singleIndex = lowerHtml.indexOf(singleMarker);
  const markerIndexes = [doubleIndex, singleIndex].filter(index => index >= 0);
  if (markerIndexes.length !== 1) return res.status(400).json({ error: "canonical_manifest_missing_or_duplicated" });
  const manifestIndex = markerIndexes[0];
  const scriptStart = lowerHtml.lastIndexOf("<script", manifestIndex);
  const scriptOpenEnd = lowerHtml.indexOf(">", manifestIndex);
  const scriptCloseStart = lowerHtml.indexOf("</script>", scriptOpenEnd);
  const scriptOpenTag = scriptStart >= 0 && scriptOpenEnd >= 0 ? lowerHtml.slice(scriptStart, scriptOpenEnd + 1) : "";
  if (scriptStart < 0 || scriptOpenEnd < 0 || scriptCloseStart < 0 ||
      !(scriptOpenTag.includes('type="application/cadas+json"') || scriptOpenTag.includes("type='application/cadas+json'"))) {
    return res.status(400).json({ error: "canonical_manifest_missing_or_duplicated" });
  }
  const manifestText = parsed.data.html.slice(scriptOpenEnd + 1, scriptCloseStart);
  let manifestValue: unknown;
  try {
    manifestValue = JSON.parse(manifestText);
  } catch {
    return res.status(400).json({ error: "canonical_manifest_invalid_json" });
  }
  const manifest = validateCanonicalManifest(manifestValue);
  if (!manifest.success ||
      manifest.data.packageCode !== parsed.data.packageCode ||
      manifest.data.version !== parsed.data.version ||
      manifest.data.packageType !== parsed.data.packageType) {
    return res.status(422).json({ error: "canonical_manifest_invalid_or_mismatched" });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: "package_storage_not_configured" });

  const hash = createHash("sha256").update(parsed.data.html, "utf8").digest("hex");
  const pathname = `cadas/packages/${parsed.data.packageCode}/${parsed.data.version}/index.html`;
  try {
    const blob = await put(pathname, parsed.data.html, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "text/html; charset=utf-8",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return res.status(201).json({
      contentUri: blob.url,
      contentSha256: hash,
      pathname: blob.pathname,
      sizeBytes: Buffer.byteLength(parsed.data.html, "utf8"),
    });
  } catch {
    return res.status(409).json({ error: "package_version_path_exists_or_upload_failed" });
  }
}
