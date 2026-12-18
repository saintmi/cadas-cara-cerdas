import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";

const mocks = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock("@vercel/blob", () => ({ put: mocks.put }));
import handler from "./media-ingest.js";

type TestResponse = VercelResponse & { statusCode: number; body: unknown; headers: Record<string, unknown> };
function makeResponse(): TestResponse {
  const response = {
    statusCode: 200,
    body: undefined as unknown,
    headers: {} as Record<string, unknown>,
    setHeader(name: string, value: unknown) { this.headers[name] = value; },
    status(code: number) { this.statusCode = code; return this; },
    json(body: unknown) { this.body = body; return this; },
  };
  return response as unknown as TestResponse;
}
function makeRequest(bytes: Buffer, overrides: Record<string, string> = {}) {
  const headers = {
    authorization: "Bearer ci-media-ingest-token",
    "content-type": "video/mp4",
    "content-length": String(bytes.byteLength),
    "x-cadas-package-code": "G04-M01-O1",
    "x-cadas-package-version": "1.0.0",
    "x-cadas-content-sha256": createHash("sha256").update(bytes).digest("hex"),
    ...overrides,
  };
  const req = {
    method: "POST",
    headers,
    async *[Symbol.asyncIterator]() { yield bytes; },
  };
  return req as unknown as VercelRequest;
}
const validMp4 = () => Buffer.from([0,0,0,24,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d,0,0,0,0]);
async function call(bytes: Buffer, overrides: Record<string, string> = {}) {
  const res = makeResponse();
  await handler(makeRequest(bytes, overrides), res);
  return res;
}

describe("authenticated package media ingest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CADAS_PACKAGE_MEDIA_INGEST_TOKEN = "ci-media-ingest-token";
    process.env.BLOB_READ_WRITE_TOKEN = "ci-mocked-blob-token";
    mocks.put.mockResolvedValue({
      url: "https://blob.example.test/cadas/packages/G04-M01-O1/1.0.0/media/test.mp4",
      pathname: "cadas/packages/G04-M01-O1/1.0.0/media/test.mp4",
    });
  });

  it("stores an MP4 only after bearer and SHA-256 verification", async () => {
    const bytes = validMp4();
    const res = await call(bytes);
    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      mediaUri: "https://blob.example.test/cadas/packages/G04-M01-O1/1.0.0/media/test.mp4",
      mediaSha256: createHash("sha256").update(bytes).digest("hex"),
      sizeBytes: bytes.byteLength,
      contentType: "video/mp4",
    });
    expect(mocks.put).toHaveBeenCalledWith(
      expect.stringContaining("/media/"),
      bytes,
      expect.objectContaining({ access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "video/mp4" }),
    );
  });

  it("rejects missing or incorrect bearer credentials before reading or storing media", async () => {
    const res = await call(validMp4(), { authorization: "Bearer wrong-token" });
    expect(res.statusCode).toBe(401);
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it("rejects non-MP4 content types", async () => {
    const res = await call(Buffer.from("mock mp4 bytes"), { "content-type": "application/octet-stream" });
    expect(res.statusCode).toBe(415);
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it("rejects a body whose digest differs from the declared SHA-256", async () => {
    const res = await call(Buffer.from("mock mp4 bytes"), { "x-cadas-content-sha256": "0".repeat(64) });
    expect(res.statusCode).toBe(422);
    expect(res.body).toMatchObject({ error: "media_hash_mismatch" });
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it("rejects a non-MP4 payload even when its content type claims video/mp4", async () => {
    const res = await call(Buffer.from("not an mp4"));
    expect(res.statusCode).toBe(415);
    expect(res.body).toMatchObject({ error: "invalid_mp4_container" });
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it("does not write when Blob storage is not configured", async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    const res = await call(Buffer.from("mock mp4 bytes"));
    expect(res.statusCode).toBe(503);
    expect(mocks.put).not.toHaveBeenCalled();
  });
});
