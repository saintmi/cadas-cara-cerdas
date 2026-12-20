import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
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

import handler from "./index.js";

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

const actor = { appUserId: "admin-1", role: "super_admin" };
const subjectId = "11111111-1111-4111-8111-111111111111";
const levelId = "22222222-2222-4222-8222-222222222222";
const competencyId = "33333333-3333-4333-8333-333333333333";
const packageId = "44444444-4444-4444-8444-444444444444";
const versionId = "55555555-5555-4555-8555-555555555555";
const contentUri = "https://ci.public.blob.vercel-storage.com/cadas/PKG-CI-01/index.html";

function htmlArtifact() {
  const manifest = {
    schemaVersion: "1.0",
    packageCode: "PKG-CI-01",
    version: "1.0.0",
    packageType: "core_learning",
    competencies: ["COMP-01"],
    questions: [{
      id: "Q01",
      responseType: "single_choice",
      prompt: "Berapa hasil 2 + 3?",
      options: [{ id: "A", text: "5" }, { id: "B", text: "6" }],
    }],
  };
  return '<!doctype html><html><head><title>CI student package</title></head><body><main>Materi siswa</main>' +
    '<script id="cadas-manifest" type="application/cadas+json">' +
    JSON.stringify(manifest) + "</script></body></html>";
}

function request(html: string, hash: string): VercelRequest {
  return {
    method: "POST",
    headers: {},
    body: {
      packageCode: "PKG-CI-01",
      subjectId,
      academicLevelId: levelId,
      title: "Paket CI siswa",
      version: "1.0.0",
      packageType: "core_learning",
      contentUri,
      contentSha256: hash,
      competencyIds: [competencyId],
    },
  } as unknown as VercelRequest;
}

describe("package registration verifies uploaded student HTML artifact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCadasActor.mockResolvedValue(actor);
    mocks.toRequestHeaders.mockReturnValue(new Headers());
    mocks.withActor.mockImplementation(async (_actor, callback) => callback({ query: mocks.query }));
    mocks.query.mockImplementation(async (sql: string) => {
      if (sql.includes("FROM cadas.competencies")) {
        return { rowCount: 1, rows: [{ id: competencyId, code: "COMP-01" }] };
      }
      if (sql.includes("FROM cadas.learning_packages WHERE package_code")) {
        return { rowCount: 0, rows: [] };
      }
      if (sql.includes("INSERT INTO cadas.learning_packages")) {
        return { rowCount: 1, rows: [{ id: packageId, package_code: "PKG-CI-01" }] };
      }
      if (sql.includes("INSERT INTO cadas.package_versions")) {
        return { rowCount: 1, rows: [{ id: versionId, content_uri: contentUri }] };
      }
      return { rowCount: 1, rows: [] };
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("registers the exact HTML bytes only after SHA-256 and canonical manifest checks", async () => {
    const html = htmlArtifact();
    const hash = createHash("sha256").update(html, "utf8").digest("hex");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(html, {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    })));
    const res = makeResponse();

    await handler(request(html, hash), res);

    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({ version: { id: versionId, content_uri: contentUri } });
    expect(mocks.query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO cadas.package_versions"),
      expect.arrayContaining([contentUri, hash]),
    );
  });

  it("rejects an uploaded HTML hash mismatch before writing any package records", async () => {
    const html = htmlArtifact();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(html, {
      status: 200,
      headers: { "content-type": "text/html" },
    })));
    const res = makeResponse();

    await handler(request(html, "0".repeat(64)), res);

    expect(res.statusCode).toBe(422);
    expect(res.body).toMatchObject({ error: "uploaded_html_hash_mismatch" });
    expect(mocks.withActor).not.toHaveBeenCalled();
  });
});
