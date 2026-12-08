import { afterEach, describe, expect, it, vi } from "vitest";
import {
  essayModelProposalSchema,
  essayRubricSchema,
  evaluateFreeEssay,
  evaluateFreeEssayWithCarbon,
  type EssayEvaluationContext,
} from "./essay-evaluator";

const dimensionIds = [
  "final_result",
  "mathematical_steps",
  "conceptual_reasoning",
  "method_selection",
  "error_localization",
  "communication",
] as const;

const context: EssayEvaluationContext = {
  submissionId: "11111111-1111-4111-8111-111111111111",
  packageVersionId: "22222222-2222-4222-8222-222222222222",
  questionId: "INT-01",
  rubricVersion: 1,
  question: {
    id: "INT-01",
    prompt: "Selesaikan 3(x + 2) = 21 dan jelaskan alasan setiap langkah.",
    responseType: "long_text",
  },
  response: {
    schema_version: "cadas.free_essay.v1",
    revision: 1,
    content: [
      { id: "p1", type: "text", text: "Saya membagi kedua sisi dengan 3." },
      { id: "m1", type: "math", latex: "x+2=7", display: "block" },
      { id: "p2", type: "text", text: "Kemudian saya mengurangi 2." },
      { id: "m2", type: "math", latex: "x=5", display: "block" },
    ],
  },
  rubric: {
    maxScore: 10,
    essayRubric: {
      schemaVersion: "cadas.essay.rubric.v1",
      enabled: true,
      dimensions: [
        { id: "final_result", weight: 20, criteria: "Nilai akhir harus setara dengan penyelesaian persamaan.", scoringGuide: "Nilai 100 untuk hasil akhir benar; 0 untuk hasil yang tidak didukung." },
        { id: "mathematical_steps", weight: 20, criteria: "Setiap transformasi harus mempertahankan kesetaraan.", scoringGuide: "Nilai berdasarkan transformasi yang dapat diverifikasi." },
        { id: "conceptual_reasoning", weight: 20, criteria: "Penjelasan menunjukkan pemahaman operasi invers.", scoringGuide: "Nilai berdasarkan alasan konseptual yang tertulis." },
        { id: "method_selection", weight: 15, criteria: "Metode yang dipilih sesuai dengan struktur persamaan.", scoringGuide: "Metode alternatif yang sah mendapat nilai penuh." },
        { id: "error_localization", weight: 15, criteria: "Kesalahan dilokalisasi pada langkah pertama yang tidak valid.", scoringGuide: "Tidak ada kesalahan mendapat nilai penuh." },
        { id: "communication", weight: 10, criteria: "Urutan jawaban dan notasi mudah diikuti.", scoringGuide: "Nilai berdasarkan kejelasan komunikasi." },
      ],
      referenceSolutions: ["Bagi kedua sisi dengan 3, lalu kurangi 2 sehingga x=5."],
      acceptedAlternativeMethods: ["Distribusikan 3 terlebih dahulu, lalu isolasi x."],
      commonMisconceptions: ["Membagi hanya satu suku pada ruas kiri."],
      criticalErrors: [{ code: "one_sided_operation", description: "Operasi hanya diterapkan pada satu sisi persamaan." }],
      ambiguityPolicy: "Jika notasi atau langkah tidak dapat ditentukan dari blok sumber, kembalikan needs_review.",
    },
  },
};

function proposal(overrides: Record<string, unknown> = {}) {
  return {
    status: "assessed",
    dimensions: dimensionIds.map((id) => ({
      id,
      score: 100,
      evidence: [{
        blockId: id === "final_result" ? "m2" : id === "mathematical_steps" ? "m1" : "p1",
        quote: id === "final_result" ? "x=5" : id === "mathematical_steps" ? "x+2=7" : "Saya membagi kedua sisi dengan 3.",
        explanation: "Evidence berasal dari jawaban siswa.",
      }],
    })),
    finalAnswerStatus: "correct",
    reasoningValidity: "valid",
    methodClassification: "alternative",
    errorClassification: "none",
    criticalErrorCodes: [],
    feedback: "Langkah penyelesaian konsisten dan menghasilkan x=5.",
    reviewReason: null,
    ...overrides,
  };
}

function mockGemini(output: unknown, status = 200) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }],
  }), { status, headers: { "content-type": "application/json" } })));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("CADAS Free Essay Evaluator contract", () => {
  it("requires exactly six unique rubric dimensions whose weights total 100", () => {
    expect(essayRubricSchema.safeParse(context.rubric.essayRubric).success).toBe(true);
    const invalid = {
      ...context.rubric.essayRubric,
      dimensions: context.rubric.essayRubric.dimensions.map((dimension, index) =>
        index === 0 ? { ...dimension, weight: 99 } : dimension,
      ),
    };
    expect(essayRubricSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects malformed model proposals before any score is persisted", () => {
    expect(essayModelProposalSchema.safeParse(proposal()).success).toBe(true);
    expect(essayModelProposalSchema.safeParse({ ...proposal(), dimensions: [] }).success).toBe(false);
    expect(essayModelProposalSchema.safeParse({ ...proposal(), status: "full_credit" }).success).toBe(false);
  });

  it("uses Gemini 4 Neon with XHIGH and calculates the weighted score server-side", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    mockGemini(proposal());
    const result = await evaluateFreeEssay(context);
    expect(result).toMatchObject({
      status: "assessed",
      score: 10,
      maxScore: 10,
      outcome: "correct",
      confidence: null,
      modelId: "gemini-4-neon",
      thinkingLevel: "XHIGH",
      promptVersion: "cadas-essay-evaluator-v1",
    });
    const request = vi.mocked(fetch).mock.calls[0];
    expect(request[0]).toContain("/models/gemini-4-neon:generateContent");
    const body = JSON.parse(String(request[1]?.body));
    expect(body.generationConfig.thinkingConfig.thinkingLevel).toBe("XHIGH");
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(request[1]?.headers).toMatchObject({ "x-goog-api-key": "test-key" });
  });

  it("rotates through numbered Google API keys when a key is rate-limited", async () => {
    vi.stubEnv("GOOGLE_API_KEY_1", "pool-key-1");
    vi.stubEnv("GOOGLE_API_KEY_2", "pool-key-2");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: JSON.stringify(proposal()) }] } }],
      }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await evaluateFreeEssay(context);
    expect(result.modelId).toBe("gemini-4-neon");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const attemptedKeys = fetchMock.mock.calls.map((call) =>
      (call[1]?.headers as Record<string, string>)["x-goog-api-key"],
    );
    expect(new Set(attemptedKeys)).toEqual(new Set(["pool-key-1", "pool-key-2"]));
  });

  it("supports standard keyboard text-only long-text responses", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    const textOnlyContext = { ...context, response: { text: "Saya membagi kedua sisi dengan 3, lalu memperoleh x=5." } };
    const textOnlyProposal = proposal();
    const dimensions = textOnlyProposal.dimensions as Array<{ evidence: Array<{ blockId: string; quote: string; explanation: string }> }>;
    for (const dimension of dimensions) {
      dimension.evidence = [{ blockId: "plain_text", quote: "x=5", explanation: "Hasil akhir ditulis eksplisit." }];
    }
    mockGemini(textOnlyProposal);
    const result = await evaluateFreeEssay(textOnlyContext);
    expect(result.status).toBe("assessed");
    expect(result.score).toBe(10);
  });

  it("sends the Carbon challenger only through its explicit benchmark entry point", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    mockGemini(proposal());
    const result = await evaluateFreeEssayWithCarbon(context);
    expect(result.modelId).toBe("gemini-4-carbon");
    expect(result.thinkingLevel).toBe("HIGH");
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain("/projects/cadas-test-project/locations/global/publishers/google/models/gemini-4-carbon:generateContent");
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(body.generationConfig.thinkingConfig.thinkingLevel).toBe("HIGH");
  });

  it("abstains when a model cites a quote that does not exist in the student's source", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    const invalidEvidence = proposal();
    const dimensions = invalidEvidence.dimensions as Array<{ evidence: Array<{ quote: string }> }>;
    dimensions[0].evidence[0].quote = "Jawaban yang tidak pernah ditulis siswa.";
    mockGemini(invalidEvidence);
    const result = await evaluateFreeEssay(context);
    expect(result.status).toBe("needs_review");
    expect(result.score).toBeNull();
    expect(result.outcome).toBe("needs_review");
    expect(result.reviewReason).toContain("Evidence could not be verified");
  });

  it("overrides an optimistic model score when deterministic arithmetic detects a contradiction", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    const contradictoryContext = {
      ...context,
      response: {
        schema_version: "cadas.free_essay.v1" as const,
        revision: 1,
        content: [
          { id: "p1", type: "text" as const, text: "Saya menghitung hasilnya." },
          { id: "m1", type: "math" as const, latex: "3+2=7", display: "block" as const },
        ],
      },
    };
    const optimistic = proposal();
    const dimensions = optimistic.dimensions as Array<{
      evidence: Array<{ blockId: string; quote: string; explanation: string }>;
    }>;
    for (const dimension of dimensions) {
      dimension.evidence = [{
        blockId: "p1",
        quote: "Saya menghitung hasilnya.",
        explanation: "Evidence teks siswa.",
      }];
    }
    mockGemini(optimistic);
    const result = await evaluateFreeEssay(contradictoryContext);
    expect(result).toMatchObject({
      status: "needs_review",
      score: null,
      outcome: "needs_review",
      reviewReason: expect.stringContaining("deterministic arithmetic check"),
      deterministicChecks: [{ blockId: "m1", status: "contradiction", value: "5 = 7" }],
    });
  });

  it("abstains on a model-declared ambiguous result and never invents confidence", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    mockGemini(proposal({ status: "needs_review", reviewReason: "Notasi tidak jelas." }));
    const result = await evaluateFreeEssay(context);
    expect(result).toMatchObject({ status: "needs_review", score: null, confidence: null });
  });

  it("does not auto-score an answer whose reasoning is classified as invalid", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    mockGemini(proposal({ reasoningValidity: "invalid" }));
    const result = await evaluateFreeEssay(context);
    expect(result).toMatchObject({ status: "needs_review", score: null, outcome: "needs_review" });
  });

  it("does not silently substitute a model when provider credentials are missing", async () => {
    await expect(evaluateFreeEssay(context)).rejects.toMatchObject({ code: "provider_not_configured" });
  });

  it("fails closed when a provider returns an error", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_CLOUD_PROJECT", "cadas-test-project");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("unavailable", { status: 503 })));
    await expect(evaluateFreeEssay(context)).rejects.toMatchObject({ code: "provider_unavailable" });
  });
});
