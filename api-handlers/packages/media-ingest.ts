import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { createHash, timingSafeEqual } from "node:crypto";
import { put } from "@vercel/blob";

const MAX_MEDIA_BYTES = 250 * 1024 * 1024;
const PACKAGE_CODE = /^[A-Za-z0-9_-]{3,80}$/;
const PACKAGE_VERSION = /^[A-Za-z0-9._-]{1,32}$/;
const SHA256 = /^[a-f0-9]{64}$/i;

function header(req: VercelRequest, name: string): string {
  const value = req.headers[name.toLowerCase()];
  return typeof value === "string" ? value.trim() : "";
}

function authorized(req: VercelRequest): boolean {
  const expected = process.env.CADAS_PACKAGE_MEDIA_INGEST_TOKEN;
  const supplied = header(req, "authorization").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const expectedBytes = Buffer.from(expected, "utf8");
  const suppliedBytes = Buffer.from(supplied, "utf8");
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

async function readMedia(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += bytes.length;
    if (total > MAX_MEDIA_BYTES) throw Object.assign(new Error("media_too_large"), { statusCode: 413 });
    chunks.push(bytes);
  }
  if (total === 0) throw Object.assign(new Error("empty_media"), { statusCode: 400 });
  return Buffer.concat(chunks, total);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  if (!authorized(req)) return res.status(401).json({ error: "unauthorized" });
  if ((header(req, "content-type").split(";")[0] ?? "").toLowerCase() !== "video/mp4") {
    return res.status(415).json({ error: "unsupported_media_type" });
  }
  const packageCode = header(req, "x-cadas-package-code");
  const version = header(req, "x-cadas-package-version");
  const expectedHash = header(req, "x-cadas-content-sha256").toLowerCase();
  if (!PACKAGE_CODE.test(packageCode) || !PACKAGE_VERSION.test(version) || !SHA256.test(expectedHash)) {
    return res.status(400).json({ error: "invalid_media_metadata" });
  }
  const declaredLength = Number(header(req, "content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_MEDIA_BYTES) {
    return res.status(413).json({ error: "media_too_large" });
  }
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) return res.status(503).json({ error: "package_storage_not_configured" });

  let media: Buffer;
  try {
    media = await readMedia(req);
  } catch (error) {
    const status = typeof error === "object" && error !== null && "statusCode" in error
      ? Number((error as { statusCode: unknown }).statusCode)
      : 400;
    return res.status(status === 413 ? 413 : 400).json({ error: status === 413 ? "media_too_large" : "invalid_media_body" });
  }
  const actualHash = createHash("sha256").update(media).digest("hex");
  if (actualHash !== expectedHash) return res.status(422).json({ error: "media_hash_mismatch" });
  if (media.byteLength < 12 || media.toString("ascii", 4, 8) !== "ftyp") {
    return res.status(415).json({ error: "invalid_mp4_container" });
  }

  const pathname = `cadas/packages/${packageCode}/${version}/media/${actualHash}.mp4`;
  try {
    const blob = await put(pathname, media, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "video/mp4",
      token: blobToken,
    });
    return res.status(201).json({
      mediaUri: blob.url,
      mediaSha256: actualHash,
      pathname: blob.pathname,
      sizeBytes: media.byteLength,
      contentType: "video/mp4",
    });
  } catch {
    return res.status(409).json({ error: "media_path_exists_or_upload_failed" });
  }
}
