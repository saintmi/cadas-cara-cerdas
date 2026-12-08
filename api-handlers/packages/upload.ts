import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { createHash } from "node:crypto";
import { put } from "@vercel/blob";
import { z } from "zod";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { extractCanonicalManifestFromHtml, packageTypeSchema, validateCanonicalManifest } from "../../src/lib/learning-contract.js";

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
  const extracted = extractCanonicalManifestFromHtml(parsed.data.html);
  if ("error" in extracted) return res.status(400).json({ error: extracted.error });
  const manifest = validateCanonicalManifest(extracted.manifest);
  if (!manifest.success ||
      manifest.data.packageCode !== parsed.data.packageCode ||
      manifest.data.version !== parsed.data.version ||
      manifest.data.packageType !== parsed.data.packageType) {
    return res.status(422).json({ error: "canonical_manifest_invalid_or_mismatched" });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: "package_storage_not_configured" });

  const hasLongText = manifest.data.questions.some(question => question.responseType === "long_text");
  const appOrigin = hasLongText ? getComposerAppOrigin() : null;
  if (hasLongText && !appOrigin) return res.status(503).json({ error: "composer_runtime_not_configured" });
  const uploadedHtml = hasLongText ? injectComposerRuntime(parsed.data.html, appOrigin!) : parsed.data.html;
  if (Buffer.byteLength(uploadedHtml, "utf8") > 4_000_000) return res.status(413).json({ error: "packaged_html_too_large" });
  const hash = createHash("sha256").update(uploadedHtml, "utf8").digest("hex");
  const pathname = `cadas/packages/${parsed.data.packageCode}/${parsed.data.version}/index.html`;
  try {
    const blob = await put(pathname, uploadedHtml, {
      access: "public",
      addRandomSuffix: true,
      allowOverwrite: false,
      contentType: "text/html; charset=utf-8",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return res.status(201).json({
      contentUri: blob.url,
      contentSha256: hash,
      pathname: blob.pathname,
      sizeBytes: Buffer.byteLength(uploadedHtml, "utf8"),
      composerRuntimeInjected: hasLongText,
      composerRuntimeVersion: hasLongText ? "1.0.0" : null,
    });
  } catch {
    return res.status(409).json({ error: "package_version_path_exists_or_upload_failed" });
  }
}

function getComposerAppOrigin(): string | null {
  const configured = process.env.CADAS_PUBLIC_APP_URL?.trim() || process.env.BETTER_AUTH_URL;
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.username || url.password || (url.pathname !== "/" && url.pathname !== "")) return null;
    if (process.env.NODE_ENV === "production" && url.protocol !== "https:") return null;
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function injectComposerRuntime(html: string, appOrigin: string): string {
  const mathLiveTag = '<script defer src="' + appOrigin + '/mathlive/0.111.4/mathlive.min.js" data-cadas-composer-runtime="mathlive"></script>';
  const composerTag = '<script defer src="' + appOrigin + '/cadas-free-essay-composer.v1.js" data-cadas-composer-runtime="composer" data-app-origin="' + appOrigin + '"></script>';
  const cleanHtml = html.replace(mathLiveTag, "").replace(composerTag, "");
  const tags = [mathLiveTag, composerTag].join("\\n");
  const lower = cleanHtml.toLowerCase();
  const headEnd = lower.lastIndexOf("</head>");
  return headEnd < 0
    ? tags + "\\n" + cleanHtml
    : cleanHtml.slice(0, headEnd) + tags + "\\n" + cleanHtml.slice(headEnd);
}
