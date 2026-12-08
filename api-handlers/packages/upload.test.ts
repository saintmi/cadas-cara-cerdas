import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";

const mocks = vi.hoisted(() => ({
  put: vi.fn(),
  getCadasActor: vi.fn(),
  toRequestHeaders: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({ put: mocks.put }));
vi.mock("../../src/lib/server-auth.js", () => ({
  getCadasActor: mocks.getCadasActor,
  toRequestHeaders: mocks.toRequestHeaders,
}));

import handler from "./upload.js";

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
    setHeader(name: string, value: unknown) { this.headers[name] = value; },
    status(code: number) { this.statusCode = code; return this; },
    json(body: unknown) { this.body = body; return this; },
  };
  return response as unknown as TestResponse;
}

const adminActor = { appUserId: "admin-1", role: "super_admin" };
const manifest = (responseType: "long_text" | "single_choice") => ({
  schemaVersion: "1.0",
  packageCode: "PKG-CI-01",
  version: "1.0.0",
  packageType: "core_learning",
  competencies: [],
  questions: [{
    id: "Q01",
    responseType,
    prompt: "Jelaskan jawaban.",
    ...(responseType === "single_choice" ? { options: [{ id: "A", text: "A" }, { id: "B", text: "B" }] } : {}),
  }],
});
const htmlFor = (responseType: "long_text" | "single_choice") => {
  const composerMarker = responseType === "long_text"
    ? '<div data-cadas-essay-composer data-question-id="Q01"></div>'
    : "";
  return '<!doctype html><html><head><title>CI</title></head><body><main>Materi' + composerMarker + '</main></body>' +
    '<script id="cadas-manifest" type="application/cadas+json">' +
    JSON.stringify(manifest(responseType)) +
    "</script></html>";
};

async function callUpload(html: string) {
  const req = {
    method: "POST",
    headers: {},
    body: { packageCode: "PKG-CI-01", version: "1.0.0", packageType: "core_learning", html },
  } as unknown as VercelRequest;
  const res = makeResponse();
  await handler(req, res);
  return res;
}

describe("package upload Composer integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOB_READ_WRITE_TOKEN = "ci-mocked-blob-token";
    process.env.BETTER_AUTH_URL = "https://cadas-cara-cerdas.vercel.app";
    process.env.NODE_ENV = "production";
    mocks.getCadasActor.mockResolvedValue(adminActor);
    mocks.toRequestHeaders.mockReturnValue(new Headers());
    mocks.put.mockResolvedValue({
      url: "https://blob.example.test/cadas/packages/PKG-CI-01/1.0.0/index.html",
      pathname: "cadas/packages/PKG-CI-01/1.0.0/index.html",
    });
  });

  it("uploads long_text packages with pinned MathLive and Composer runtime", async () => {
    const sourceHtml = htmlFor("long_text");
    const res = await callUpload(sourceHtml);
    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({
      composerRuntimeInjected: true,
      composerRuntimeVersion: "1.0.0",
      contentUri: "https://blob.example.test/cadas/packages/PKG-CI-01/1.0.0/index.html",
    });
    const [pathname, uploadedHtml, options] = mocks.put.mock.calls[0];
    expect(pathname).toContain("cadas/packages/PKG-CI-01/1.0.0/index.html");
    expect(uploadedHtml).toContain("/mathlive/0.111.4/mathlive.min.js");
    expect(uploadedHtml).toContain("/cadas-free-essay-composer.v1.js");
    expect(uploadedHtml).toContain('data-cadas-essay-composer');
    expect(options).toMatchObject({ access: "public", allowOverwrite: false, contentType: "text/html; charset=utf-8" });
    expect((res.body as { contentSha256: string }).contentSha256).toMatch(/^[a-f0-9]{64}$/);
  });

  it("does not inject the Composer runtime into packages without long_text", async () => {
    const sourceHtml = htmlFor("single_choice");
    const res = await callUpload(sourceHtml);
    expect(res.statusCode).toBe(201);
    expect(res.body).toMatchObject({ composerRuntimeInjected: false, composerRuntimeVersion: null });
    expect(mocks.put.mock.calls[0][1]).toBe(sourceHtml);
  });

  it("rejects non-admin package uploads before writing to Blob", async () => {
    mocks.getCadasActor.mockResolvedValue({ appUserId: "teacher-1", role: "teacher" });
    const res = await callUpload(htmlFor("long_text"));
    expect(res.statusCode).toBe(403);
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it("rejects long_text uploads when the Composer app origin is not configured", async () => {
    delete process.env.CADAS_PUBLIC_APP_URL;
    delete process.env.BETTER_AUTH_URL;
    const res = await callUpload(htmlFor("long_text"));
    expect(res.statusCode).toBe(503);
    expect(res.body).toMatchObject({ error: "composer_runtime_not_configured" });
    expect(mocks.put).not.toHaveBeenCalled();
  });
});
