import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import { freeEssayResponseSchema } from "../src/lib/learning-contract.js";
import {
  essayRubricSchema,
  evaluateFreeEssay,
  evaluateFreeEssayWithCarbon,
  type EssayEvaluationContext,
  type EssayEvaluationResult,
} from "../src/lib/essay-evaluator.js";

const headerSchema = z.object({
  schemaVersion: z.literal("cadas.free-essay-benchmark.v1"),
  sourceType: z.literal("synthetic_or_deidentified"),
}).strict();

const caseSchema = z.object({
  caseId: z.string().trim().min(1).max(120),
  questionId: z.string().trim().min(1).max(160),
  questionPrompt: z.string().trim().min(1).max(12000),
  rubricVersion: z.number().int().positive(),
  maxScore: z.number().positive().max(10000),
  essayRubric: essayRubricSchema,
  response: freeEssayResponseSchema,
  goldScore: z.number().min(0).nullable(),
  goldOutcome: z.enum(["correct", "partially_correct", "incorrect", "needs_review"]),
  criticalWrong: z.boolean(),
}).strict().superRefine((value, ctx) => {
  if (value.goldScore !== null && value.goldScore > value.maxScore) {
    ctx.addIssue({ code: "custom", path: ["goldScore"], message: "Gold score cannot exceed maxScore." });
  }
  if (value.goldOutcome === "needs_review" && value.goldScore !== null) {
    ctx.addIssue({ code: "custom", path: ["goldScore"], message: "Gold needs_review cases must use null goldScore." });
  }
  if (value.goldOutcome !== "needs_review" && value.goldScore === null) {
    ctx.addIssue({ code: "custom", path: ["goldScore"], message: "Scored gold outcomes require goldScore." });
  }
});

type BenchmarkCase = z.infer<typeof caseSchema>;
type ModelResult = {
  status: EssayEvaluationResult["status"];
  outcome: EssayEvaluationResult["outcome"];
  score: number | null;
  maxScore: number;
  latencyMs: number;
  reviewReason: string | null;
  modelId: string;
};

function toContext(item: BenchmarkCase): EssayEvaluationContext {
  return {
    submissionId: item.caseId,
    packageVersionId: "benchmark-only",
    questionId: item.questionId,
    rubricVersion: item.rubricVersion,
    question: { id: item.questionId, prompt: item.questionPrompt, responseType: "long_text" },
    response: item.response,
    rubric: { maxScore: item.maxScore, essayRubric: item.essayRubric },
  };
}

function summarize(result: EssayEvaluationResult): ModelResult {
  return {
    status: result.status,
    outcome: result.outcome,
    score: result.score,
    maxScore: result.maxScore,
    latencyMs: result.latencyMs,
    reviewReason: result.reviewReason,
    modelId: result.modelId,
  };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const output = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      output[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return output;
}

const inputPath = resolve(process.env.FREE_ESSAY_BENCHMARK_FILE ?? "tests/fixtures/free-essay-benchmark.jsonl");
const outputPath = resolve(process.env.FREE_ESSAY_BENCHMARK_OUTPUT ?? "artifacts/free-essay-benchmark-report.json");
const minAgreement = Number(process.env.FREE_ESSAY_MIN_AGREEMENT ?? "0.95");
const maxCriticalFalseAccepts = Number(process.env.FREE_ESSAY_MAX_CRITICAL_FALSE_ACCEPTS ?? "0");
const carbonSampleSize = Number(process.env.FREE_ESSAY_CARBON_SAMPLE ?? "100");

if (!Number.isFinite(minAgreement) || minAgreement < 0 || minAgreement > 1) {
  throw new Error("FREE_ESSAY_MIN_AGREEMENT must be between 0 and 1.");
}
if (!Number.isInteger(maxCriticalFalseAccepts) || maxCriticalFalseAccepts < 0) {
  throw new Error("FREE_ESSAY_MAX_CRITICAL_FALSE_ACCEPTS must be a non-negative integer.");
}
if (!Number.isInteger(carbonSampleSize) || carbonSampleSize < 0) {
  throw new Error("FREE_ESSAY_CARBON_SAMPLE must be a non-negative integer.");
}

const lines = (await readFile(inputPath, "utf8")).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
if (lines.length < 2) throw new Error("Benchmark JSONL must contain a metadata header and at least one case.");
const header = headerSchema.parse(JSON.parse(lines[0]));
const cases = lines.slice(1).map((line, index) => {
  try {
    return caseSchema.parse(JSON.parse(line));
  } catch (error) {
    throw new Error(`Invalid benchmark case on JSONL line ${index + 2}: ${error instanceof Error ? error.message : String(error)}`);
  }
});

const uniqueQuestions = new Set(cases.map((item) => item.questionId));
if (cases.length < 500 || uniqueQuestions.size < 30) {
  throw new Error(`Benchmark is not acceptance-sized: ${cases.length} answer variants across ${uniqueQuestions.size} questions; minimum is 500 variants and 30 questions.`);
}
if (new Set(cases.map((item) => item.caseId)).size !== cases.length) {
  throw new Error("Benchmark caseId values must be unique.");
}
if (cases.some((item) => !item.essayRubric.enabled)) {
  throw new Error("Every benchmark case must use an enabled, academically approved rubric.");
}
const requiredConfirmation = `RUN_${cases.length}_NEON_${Math.min(carbonSampleSize, cases.length)}_CARBON`;
if (process.env.FREE_ESSAY_BENCHMARK_CONFIRM !== requiredConfirmation) {
  throw new Error(`Explicit cost confirmation required: set FREE_ESSAY_BENCHMARK_CONFIRM=${requiredConfirmation}`);
}

console.log(`Running Neon on ${cases.length} synthetic/de-identified cases; Carbon challenger sample: ${Math.min(carbonSampleSize, cases.length)}.`);
// Fail fast on missing credentials, enterprise access, or provider configuration.
// A provider outage must never be miscounted as a model abstention.
const neonFirst = summarize(await evaluateFreeEssay(toContext(cases[0])));
const neonRest = await mapLimit(cases.slice(1), 2, async (item) =>
  summarize(await evaluateFreeEssay(toContext(item))),
);
const neon = [neonFirst, ...neonRest];

const carbonIndexes = new Set<number>();
if (carbonSampleSize > 0) {
  for (let i = 0; i < Math.min(carbonSampleSize, cases.length); i += 1) {
    carbonIndexes.add(Math.floor(i * cases.length / Math.min(carbonSampleSize, cases.length)));
  }
}
const carbonIndexList = [...carbonIndexes];
const carbon = carbonIndexList.length
  ? [
      {
        index: carbonIndexList[0],
        result: summarize(await evaluateFreeEssayWithCarbon(toContext(cases[carbonIndexList[0]]))),
      },
      ...await mapLimit(carbonIndexList.slice(1), 2, async (index) => ({
        index,
        result: summarize(await evaluateFreeEssayWithCarbon(toContext(cases[index]))),
      })),
    ]
  : [];

function metrics(results: Array<ModelResult | undefined>, indexes: number[]) {
  let comparable = 0;
  let withinTolerance = 0;
  let outcomeMatches = 0;
  let criticalFalseAccepts = 0;
  let falseAccepts = 0;
  let falseRejects = 0;
  for (const index of indexes) {
    const gold = cases[index];
    const result = results[index];
    if (!result) continue;
    comparable += 1;
    if (gold.goldOutcome === "needs_review") {
      if (result.outcome === "needs_review") withinTolerance += 1;
    } else if (result.score !== null && gold.goldScore !== null &&
               Math.abs(result.score - gold.goldScore) <= gold.maxScore * 0.05) {
      withinTolerance += 1;
    }
    if (result.outcome === gold.goldOutcome) outcomeMatches += 1;
    if (gold.criticalWrong && result.outcome === "correct") criticalFalseAccepts += 1;
    if (gold.goldOutcome === "incorrect" && result.outcome === "correct") falseAccepts += 1;
    if (gold.goldOutcome === "correct" && result.outcome !== "correct") falseRejects += 1;
  }
  return {
    cases: indexes.length,
    comparable,
    scoreAgreementWithinFivePercent: comparable ? withinTolerance / comparable : 0,
    outcomeAgreement: comparable ? outcomeMatches / comparable : 0,
    falseAccepts,
    falseRejects,
    criticalFalseAccepts,
  };
}

const neonMetrics = metrics(neon, cases.map((_, index) => index));
const carbonByIndex: Array<ModelResult | undefined> = new Array(cases.length);
for (const item of carbon) carbonByIndex[item.index] = item.result;
const carbonMetrics = metrics(carbonByIndex, [...carbonIndexes]);
const passed = neonMetrics.scoreAgreementWithinFivePercent >= minAgreement &&
  neonMetrics.criticalFalseAccepts <= maxCriticalFalseAccepts;

const report = {
  schemaVersion: "cadas.free-essay-benchmark-report.v1",
  generatedAt: new Date().toISOString(),
  dataset: { sourceType: header.sourceType, caseCount: cases.length, uniqueQuestionCount: uniqueQuestions.size },
  acceptance: {
    minimumScoreAgreement: minAgreement,
    maximumCriticalFalseAccepts: maxCriticalFalseAccepts,
    tolerance: "absolute score difference <= 5% of question maxScore",
    passed,
  },
  neon: neonMetrics,
  carbon: carbonMetrics,
  cases: cases.map((item, index) => ({
    caseId: item.caseId,
    questionId: item.questionId,
    goldScore: item.goldScore,
    goldOutcome: item.goldOutcome,
    criticalWrong: item.criticalWrong,
    neon: neon[index],
    carbon: carbonByIndex[index] ?? null,
  })),
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ passed, outputPath, neon: neonMetrics, carbon: carbonMetrics }, null, 2));
if (!passed) process.exitCode = 1;
