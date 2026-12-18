import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";

const mocks = vi.hoisted(() => ({
  issueSignedToken: vi.fn(),
  presignUrl: vi.fn(),
  query: vi.fn(),
  getCadasActor: vi.fn(),
}));
vi.mock("@vercel/blob", () => ({
  issueSignedToken: mocks.issueSignedToken,
  presignUrl: mocks.presignUrl,
}));
vi.mock("../../src/lib/app-db.js", () => ({
  withActor: vi.fn((_actor: unknown, callback: (client: unknown) => unknown) =>
    callback({ query: mocks.query })),
}));
vi.mock("../../src/lib/server-auth.js", () => ({
  getCadasActor: mocks.getCadasActor,
  toRequestHeaders: (headers: unknown) => headers,
}));
import handler from "./media-access.js";

class ResponseMock {
  statusCode = 200;
  body: unknown;
  headers: Record<string, unknown> = {};
  ended = false;
  setHeader(name: string, value: unknown) { this.headers[name] = value; }
  status(code: number) { this.statusCode = code; return this as unknown as VercelResponse; }
  json(body: unknown) { this.body = body; return this as unknown as VercelResponse; }
  end() { this.ended = true; return this as unknown as VercelResponse; }
}
function makeResponse() { return new ResponseMock(); }
const actor = { appUserId: "user-123", role: "student" };
const query = {
  packageCode: "G04-M01-O1",
  version: "1.0.0",
  sha256: "a".repeat(64),
};
function makeRequest(method = "GET", values: Record<string, unknown> = query) {
  return {
    method,
    headers: { cookie: "session=ci" },
    query: values,
  } as unknown as VercelRequest;
}
async function call(method?: string, values?: Record<string, unknown>) {
  const res = makeResponse();
  await handler(makeRequest(method, values), res as unknown as VercelResponse);
  return res;
}

describe("private package media delivery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID = "ci-private-store";
    mocks.getCadasActor.mockResolvedValue(actor);
    mocks.query.mockResolvedValue({
      rowCount: 1,
      rows: [{
        publication_status: "published",
        trial_safety_status: "safe",
        student_assignment_access: true,
        teacher_assignment_access: false,
        trial_reviewer_access: false,
      }],
    });
    mocks.issueSignedToken.mockResolvedValue({ delegationToken: "delegation" });
    mocks.presignUrl.mockResolvedValue({ presignedUrl: "https://private.blob.example/signed-get" });
  });

  it("requires an authenticated CADAS actor", async () => {
    mocks.getCadasActor.mockResolvedValue(null);
    const res = await call();
    expect(res.statusCode).toBe(401);
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("rejects invalid path parameters before querying package access", async () => {
    const res = await call("GET", { ...query, sha256: "not-a-hash" });
    expect(res.statusCode).toBe(400);
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("fails closed when a private store is not configured", async () => {
    delete process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID;
    const res = await call();
    expect(res.statusCode).toBe(503);
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });

  it("issues a short-lived private GET only after assignment authorization", async () => {
    const res = await call();
    expect(res.statusCode).toBe(302);
    expect(res.headers.Location).toBe("https://private.blob.example/signed-get");
    expect(res.headers["Cache-Control"]).toBe("no-store");
    expect(mocks.issueSignedToken).toHaveBeenCalledWith(expect.objectContaining({
      storeId: "ci-private-store",
      pathname: `cadas/packages/G04-M01-O1/1.0.0/media/${query.sha256}.mp4`,
      operations: ["get"],
    }));
    expect(mocks.presignUrl).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      operation: "get",
      access: "private",
      useCache: false,
    }));
  });

  it("denies a student without an active package assignment", async () => {
    mocks.query.mockResolvedValue({
      rowCount: 1,
      rows: [{
        publication_status: "published",
        trial_safety_status: "safe",
        student_assignment_access: false,
        teacher_assignment_access: false,
        trial_reviewer_access: false,
      }],
    });
    const res = await call();
    expect(res.statusCode).toBe(403);
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });

  it("allows a trial reviewer only after a safe candidate has been opened", async () => {
    mocks.query.mockResolvedValue({
      rowCount: 1,
      rows: [{
        publication_status: "trial_available",
        trial_safety_status: "safe",
        student_assignment_access: false,
        teacher_assignment_access: false,
        trial_reviewer_access: true,
      }],
    });
    const res = await call();
    expect(res.statusCode).toBe(302);
    expect(mocks.issueSignedToken).toHaveBeenCalled();
  });

  it("blocks trial media when the safety gate is not safe", async () => {
    mocks.query.mockResolvedValue({
      rowCount: 1,
      rows: [{
        publication_status: "trial_available",
        trial_safety_status: "blocked",
        student_assignment_access: false,
        teacher_assignment_access: false,
        trial_reviewer_access: true,
      }],
    });
    const res = await call();
    expect(res.statusCode).toBe(403);
    expect(mocks.issueSignedToken).not.toHaveBeenCalled();
  });
});
