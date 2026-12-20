import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";

const mocks = vi.hoisted(() => ({
  withActor: vi.fn(),
  getCadasActor: vi.fn(),
  toRequestHeaders: vi.fn(),
  query: vi.fn(),
}));

vi.mock("../../src/lib/app-db.js", () => ({ withActor: mocks.withActor }));
vi.mock("../../src/lib/server-auth.js", () => ({
  getCadasActor: mocks.getCadasActor,
  toRequestHeaders: mocks.toRequestHeaders,
}));

import handler from "./session.js";

type TestResponse = VercelResponse & {
  statusCode: number;
  body: unknown;
  headers: Record<string, unknown>;
};

function makeResponse(): TestResponse {
  const response = {
    statusCode: 200,
    body: undefined as unknown,
    headers: {} as Record<string, unknown>,
    setHeader(name: string, value: unknown) { response.headers[name] = value; },
    status(code: number) { response.statusCode = code; return response; },
    json(body: unknown) { response.body = body; return response; },
  };
  return response as unknown as TestResponse;
}

const sessionId = "66666666-6666-4666-8666-666666666666";
const contentUri = "https://ci.public.blob.vercel-storage.com/cadas/PKG-CI-01/index.html";
const contentSha256 = "a".repeat(64);

describe("learning session launch preserves the registered artifact identity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCadasActor.mockResolvedValue({ appUserId: "student-1", role: "student" });
    mocks.toRequestHeaders.mockReturnValue(new Headers());
    mocks.withActor.mockImplementation(async (_actor, callback) =>
      callback({ query: mocks.query }));
    mocks.query.mockImplementation(async (sql: string) => {
      if (sql.includes("FROM cadas.learning_sessions ls") && sql.includes("JOIN cadas.package_versions pv")) {
        return {
          rowCount: 1,
          rows: [{
            id: sessionId,
            status: "in_progress",
            package_version_id: "55555555-5555-4555-8555-555555555555",
            version: "1.0.0",
            package_type: "core_learning",
            content_uri: contentUri,
            content_sha256: contentSha256,
            assignment_title: "Paket uji hash",
            client_resume_state: { drafts: { Q01: "5" } },
          }],
        };
      }
      if (sql.includes("FROM cadas.answer_submissions")) return { rowCount: 0, rows: [] };
      if (sql.includes("FROM cadas.learning_events")) return { rowCount: 0, rows: [] };
      throw new Error("Unexpected query in session launch test");
    });
  });

  it("returns the exact stored URI and SHA-256 to the authorized student launch", async () => {
    const req = {
      method: "GET",
      headers: {},
      query: { sessionId },
    } as unknown as VercelRequest;
    const res = makeResponse();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      session: {
        id: sessionId,
        content_uri: contentUri,
        content_sha256: contentSha256,
        resume_state: { drafts: { Q01: "5" } },
        can_submit: true,
      },
    });
    expect(mocks.query).toHaveBeenCalledTimes(3);
  });
});
