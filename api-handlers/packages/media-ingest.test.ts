import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  issueSignedToken: vi.fn(),
  presignUrl: vi.fn(),
}));
vi.mock("@vercel/blob", () => mocks);
import handler from "./media-ingest.js";

type TestResponse = VercelResponse & { statusCode: number; body: unknown; headers: Record<string, unknown> };
class ResponseMock {
  statusCode = 200;
  body: unknown = undefined;
  headers: Record<string, unknown> = {};
  setHeader(name: string, value: unknown) { this.headers[name] = value; }
  status(code: number) { this.statusCode = code; return this as unknown as VercelResponse; }
  json(body: unknown) { this.body = body; return this as unknown as VercelResponse; }
}
function makeResponse(): TestResponse {
  return new ResponseMock() as unknown as TestResponse;
}
const validMp4 = () => Buffer.from([0,0,0,24,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d,0,0,0,0]);
function makeRequest(body: unknown, authorization = "Bearer ci-media-ingest-token") {
  return {
    method: "POST",
    headers: { authorization },
    body,
  } as unknown as VercelRequest;
}
async function call(body: unknown, authorization?: string) {
  const res = makeResponse();
  await handler(makeRequest(body, authorization), res);
  return res;
}
function input(bytes: Buffer) {
  return {
    packageCode: "G04-M01-O1",
    version: "1.0.0",
    sha256: createHash("sha256").update(bytes).digest("hex"),
    sizeBytes: bytes.byteLength,
  };
}
function blobResult(bytes: Buffer) {
  return {
    statusCode: 200,
    stream: new ReadableStream<Uint8Array>({
      start(controller) { controller.enqueue(bytes); controller.close(); },
    }),
    blob: {
      url: "https://blob.example.test/cadas/packages/G04-M01-O1/1.0.0/media/test.mp4",
      pathname: "cadas/packages/G04-M01-O1/1.0.0/media/test.mp4",
      size: bytes.byteLength,
      contentType: "video/mp4",
    },
  };
}

describe("direct package media ingest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CADAS_PACKAGE_MEDIA_INGEST_TOKEN = "ci-media-ingest-token";
    process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID = "ci-private-store";
    process.env.CADAS_PUBLIC_APP_URL = "https://lescadas.site";
    process.env.BLOB_READ_WRITE_TOKEN = "ci-mocked-blob-token";
    mocks.issueSignedToken.mockResolvedValue({ delegationToken: "delegation", clientSigningToken: "signing", validUntil: Date.now() + 600000 });
    mocks.presignUrl.mockResolvedValue({ presignedUrl: "https://blob-upload.example.test/signed-put" });
    mocks.get.mockResolvedValue(blobResult(validMp4()));
  });

  it("issues a ten-minute single-path MP4 upload URL with strict size and type constraints", async () => {
    const media = validMp4();
    const res = await call({ action: "authorize", ...input(media) });
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ pathname: expect.stringContaining(input(media).sha256), uploadUrl: "https://blob-upload.example.test/signed-put" });
    expect(mocks.issueSignedToken).toHaveBeenCalledWith(expect.objectContaining({
      storeId: "ci-private-store", operations: ["put"], maximumSizeInBytes: media.byteLength, allowedContentTypes: ["video/mp4"],
    }));
    expect(mocks.presignUrl).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      operation: "put", access: "private", maximumSizeInBytes: media.byteLength, allowedContentTypes: ["video/mp4"],
    }));
  });


  it("fails closed when the private media store is not configured", async () => {
    delete process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID;
    const res = await call({ action: "authorize", ...input(validMp4()) });
    expect(res.statusCode).toBe(503);
    expect(res.body).toMatchObject({ error: "private_package_storage_not_configured" });
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });

  it("rejects incorrect credentials before requesting a signed upload URL", async () => {
    const res = await call({ action: "authorize", ...input(validMp4()) }, "Bearer wrong");
    expect(res.statusCode).toBe(401);
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });

  it("rejects invalid package metadata and sizes", async () => {
    const res = await call({ action: "authorize", ...input(validMp4()), sizeBytes: 0 });
    expect(res.statusCode).toBe(400);
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });

  it("finalizes only after reading back the exact object and verifying its hash", async () => {
    const media = validMp4();
    mocks.get.mockResolvedValue(blobResult(media));
    const res = await call({ action: "finalize", ...input(media) });
    expect(res.statusCode).toBe(201);
    expect(mocks.get).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ access: "private", storeId: "ci-private-store", useCache: false }));
    expect(res.body).toMatchObject({
      mediaUri: "https://lescadas.site/api/packages/media-access?packageCode=G04-M01-O1&version=1.0.0&sha256=" + input(media).sha256,
      mediaSha256: input(media).sha256,
      sizeBytes: media.byteLength,
      contentType: "video/mp4",
    });
  });

  it("rejects read-back content whose digest differs from the declared digest", async () => {
    const media = validMp4();
    mocks.get.mockResolvedValue(blobResult(Buffer.from([0,0,0,24,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d,0,0,0,1])));
    const res = await call({ action: "finalize", ...input(media) });
    expect(res.statusCode).toBe(422);
    expect(res.body).toMatchObject({ error: "media_hash_mismatch" });
  });

  it("rejects an object that is not a valid MP4 container", async () => {
    const bytes = Buffer.from("not an mp4 container");
    mocks.get.mockResolvedValue(blobResult(bytes));
    const res = await call({ action: "finalize", ...input(bytes) });
    expect(res.statusCode).toBe(415);
    expect(res.body).toMatchObject({ error: "invalid_mp4_container" });
  });
});
