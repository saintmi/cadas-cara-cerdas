import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { createHash, timingSafeEqual } from "node:crypto";
import { get, issueSignedToken, presignUrl } from "@vercel/blob";

const MAX_MEDIA_BYTES = 250 * 1024 * 1024;
const PACKAGE_CODE = /^[A-Za-z0-9_-]{3,80}$/;
const PACKAGE_VERSION = /^[A-Za-z0-9._-]{1,32}$/;
const SHA256 = /^[a-f0-9]{64}$/i;
const TOKEN_TTL_MS = 10 * 60 * 1000;
const MEDIA_ACCESS = "private" as const;

function privateStoreId(): string {
  return process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID?.trim() ?? "";
}

function mediaAccessUri(input: NonNullable<ReturnType<typeof metadata>>): string {
  const configured = process.env.CADAS_PUBLIC_APP_URL?.trim() || process.env.BETTER_AUTH_URL?.trim();
  if (!configured) throw Object.assign(new Error("package_media_app_origin_not_configured"), { statusCode: 503 });
  let origin: URL;
  try { origin = new URL(configured); } catch { throw Object.assign(new Error("package_media_app_origin_invalid"), { statusCode: 503 }); }
  if (origin.protocol !== "https:" || origin.username || origin.password || (origin.pathname !== "/" && origin.pathname !== "")) {
    throw Object.assign(new Error("package_media_app_origin_invalid"), { statusCode: 503 });
  }
  const url = new URL("/api/packages/media-access", origin.origin);
  url.searchParams.set("packageCode", input.packageCode);
  url.searchParams.set("version", input.version);
  url.searchParams.set("sha256", input.sha256);
  return url.toString();
}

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

function requestBody(req: VercelRequest): Record<string, unknown> | null {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) return null;
  return req.body as Record<string, unknown>;
}

function metadata(body: Record<string, unknown> | null) {
  const packageCode = typeof body?.packageCode === "string" ? body.packageCode.trim() : "";
  const version = typeof body?.version === "string" ? body.version.trim() : "";
  const sha256 = typeof body?.sha256 === "string" ? body.sha256.trim().toLowerCase() : "";
  const sizeBytes = Number(body?.sizeBytes);
  if (!PACKAGE_CODE.test(packageCode) || !PACKAGE_VERSION.test(version) || !SHA256.test(sha256) ||
      !Number.isSafeInteger(sizeBytes) || sizeBytes < 12 || sizeBytes > MAX_MEDIA_BYTES) return null;
  return { packageCode, version, sha256, sizeBytes };
}

function pathnameFor(input: NonNullable<ReturnType<typeof metadata>>): string {
  return `cadas/packages/${input.packageCode}/${input.version}/media/${input.sha256}.mp4`;
}

async function authorizeUpload(input: NonNullable<ReturnType<typeof metadata>>) {
  const pathname = pathnameFor(input);
  const validUntil = Date.now() + TOKEN_TTL_MS;
  const storeId = privateStoreId();
  const token = await issueSignedToken({
    storeId,
    pathname,
    operations: ["put"],
    validUntil,
    maximumSizeInBytes: input.sizeBytes,
    allowedContentTypes: ["video/mp4"],
  });
  const { presignedUrl } = await presignUrl(token, {
    pathname,
    operation: "put",
    access: MEDIA_ACCESS,
    validUntil,
    maximumSizeInBytes: input.sizeBytes,
    allowedContentTypes: ["video/mp4"],
    allowOverwrite: true,
    addRandomSuffix: false,
  });
  return { pathname, uploadUrl: presignedUrl, expiresAt: new Date(validUntil).toISOString() };
}

async function verifyUploadedMedia(input: NonNullable<ReturnType<typeof metadata>>) {
  const pathname = pathnameFor(input);
  const result = await get(pathname, { access: MEDIA_ACCESS, storeId: privateStoreId(), useCache: false });
  if (!result || result.statusCode !== 200) {
    throw Object.assign(new Error("uploaded_media_not_found"), { statusCode: 404 });
  }
  if (result.blob.size !== input.sizeBytes || result.blob.contentType.split(";")[0]?.toLowerCase() !== "video/mp4") {
    throw Object.assign(new Error("uploaded_media_metadata_mismatch"), { statusCode: 422 });
  }

  const hash = createHash("sha256");
  const prefix: Buffer[] = [];
  let prefixBytes = 0;
  let totalBytes = 0;
  const reader = result.stream.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const bytes = Buffer.from(value);
      totalBytes += bytes.byteLength;
      if (totalBytes > MAX_MEDIA_BYTES || totalBytes > input.sizeBytes) {
        throw Object.assign(new Error("uploaded_media_size_mismatch"), { statusCode: 422 });
      }
      hash.update(bytes);
      if (prefixBytes < 12) {
        const part = bytes.subarray(0, 12 - prefixBytes);
        prefix.push(part);
        prefixBytes += part.byteLength;
      }
    }
  } finally {
    reader.releaseLock();
  }
  const actualHash = hash.digest("hex");
  const signature = Buffer.concat(prefix);
  if (totalBytes !== input.sizeBytes || actualHash !== input.sha256) {
    throw Object.assign(new Error("media_hash_mismatch"), { statusCode: 422 });
  }
  if (signature.byteLength < 12 || signature.toString("ascii", 4, 8) !== "ftyp") {
    throw Object.assign(new Error("invalid_mp4_container"), { statusCode: 415 });
  }

  return {
    mediaUri: mediaAccessUri(input),
    mediaSha256: actualHash,
    pathname: result.blob.pathname,
    sizeBytes: totalBytes,
    contentType: result.blob.contentType,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  if (!authorized(req)) return res.status(401).json({ error: "unauthorized" });

  const body = requestBody(req);
  const action = body?.action;
  const input = metadata(body);
  if (!input || (action !== "authorize" && action !== "finalize")) {
    return res.status(400).json({ error: "invalid_media_metadata" });
  }
  if (!privateStoreId()) return res.status(503).json({ error: "private_package_storage_not_configured" });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL_OIDC_TOKEN) {
    return res.status(503).json({ error: "package_storage_not_configured" });
  }

  try {
    if (action === "authorize") {
      const result = await authorizeUpload(input);
      return res.status(200).json(result);
    }
    const receipt = await verifyUploadedMedia(input);
    return res.status(201).json(receipt);
  } catch (error) {
    const status = typeof error === "object" && error !== null && "statusCode" in error
      ? Number((error as { statusCode: unknown }).statusCode)
      : 503;
    const safeStatus = [404, 415, 422].includes(status) ? status : 503;
    const code = error instanceof Error && /^[a-z0-9_]+$/.test(error.message)
      ? error.message
      : "media_ingest_failed";
    return res.status(safeStatus).json({ error: code });
  }
}
