import { createHash } from "node:crypto";
import { access, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, basename, resolve, isAbsolute } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateCanonicalManifest } from "../src/lib/learning-contract.js";

type BatchEntry = { input: string; output: string };
type Result = {
  input: string;
  output: string;
  status: "PASS" | "SKIPPED_UNCHANGED" | "FAIL";
  inputSha256?: string;
  outputSha256?: string;
  bytes?: number;
  error?: string;
};

const args = process.argv.slice(2);
const manifestArg = args.find((arg) => !arg.startsWith("--"));
if (!manifestArg) {
  throw new Error("Usage: npm run material:generate:batch -- <batch.json> [--report <report.json>] [--overwrite] [--concurrency <n>]");
}
const reportIndex = args.indexOf("--report");
const reportArg = reportIndex >= 0 ? args[reportIndex + 1] : undefined;
if (reportIndex >= 0 && (!reportArg || reportArg.startsWith("--"))) {
  throw new Error("--report requires a file path.");
}
const overwrite = args.includes("--overwrite");
const concurrencyIndex = args.indexOf("--concurrency");
const concurrencyArg = concurrencyIndex >= 0 ? Number(args[concurrencyIndex + 1]) : 4;
if (!Number.isInteger(concurrencyArg) || concurrencyArg < 1 || concurrencyArg > 8) {
  throw new Error("--concurrency must be an integer from 1 to 8.");
}
const concurrency = concurrencyArg;
const manifestPath = resolve(manifestArg);
const manifestDir = dirname(manifestPath);
const parsedBatch = JSON.parse(await readFile(manifestPath, "utf8")) as unknown;
if (!parsedBatch || typeof parsedBatch !== "object" || Array.isArray(parsedBatch)) {
  throw new Error("Batch manifest must be a JSON object.");
}
const batch = parsedBatch as { schemaVersion?: unknown; packages?: unknown };
if (batch.schemaVersion !== "1.0" || !Array.isArray(batch.packages) || batch.packages.length === 0) {
  throw new Error("Batch manifest requires schemaVersion '1.0' and a non-empty packages array.");
}
if (batch.packages.length > 1000) throw new Error("A batch may contain at most 1000 packages.");
const entries: BatchEntry[] = batch.packages.map((value, index) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("packages[" + index + "] must be an object.");
  }
  const item = value as Record<string, unknown>;
  if (typeof item.input !== "string" || !item.input.trim() || typeof item.output !== "string" || !item.output.trim()) {
    throw new Error("packages[" + index + "] requires non-empty input and output paths.");
  }
  return {
    input: isAbsolute(item.input) ? resolve(item.input) : resolve(manifestDir, item.input),
    output: isAbsolute(item.output) ? resolve(item.output) : resolve(manifestDir, item.output),
  };
});
const outputs = entries.map((entry) => entry.output.toLowerCase());
if (new Set(outputs).size !== outputs.length) throw new Error("Each package must have a unique output path.");
for (const entry of entries) {
  if (entry.input === entry.output) throw new Error("Input and output paths must be different: " + entry.input);
}

const generatorPath = resolve("scripts/generate-material.ts");
const results: Result[] = new Array(entries.length);
let nextIndex = 0;
async function worker() {
  while (true) {
    const index = nextIndex++;
    if (index >= entries.length) return;
    const entry = entries[index];
    const result: Result = { input: entry.input, output: entry.output, status: "FAIL" };
    results[index] = result;
    let tempPath = "";
    try {
      const inputBytes = await readFile(entry.input);
      result.inputSha256 = createHash("sha256").update(inputBytes).digest("hex");
      const canonical = validateCanonicalManifest(JSON.parse(inputBytes.toString("utf8")) as unknown);
      if (!canonical.success) {
        throw new Error("Canonical validation failed: " + JSON.stringify(canonical.error.issues));
      }
      await mkdir(dirname(entry.output), { recursive: true });
      tempPath = resolve(dirname(entry.output), "." + basename(entry.output) + "." + process.pid + "." + index + ".tmp");
      await runGenerator(generatorPath, entry.input, tempPath);
      const outputBytes = await readFile(tempPath);
      result.outputSha256 = createHash("sha256").update(outputBytes).digest("hex");
      result.bytes = outputBytes.byteLength;
      const existing = await readOptional(entry.output);
      if (existing && existing.equals(outputBytes)) {
        result.status = "SKIPPED_UNCHANGED";
        await rm(tempPath, { force: true });
        continue;
      }
      if (existing && !overwrite) {
        throw new Error("Output already exists with different content; pass --overwrite to replace it.");
      }
      await rename(tempPath, entry.output);
      result.status = "PASS";
    } catch (error) {
      result.error = error instanceof Error ? error.message : String(error);
      if (tempPath) await rm(tempPath, { force: true }).catch(() => undefined);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, () => worker()));

const summary = {
  schemaVersion: "1.0",
  generatedAt: new Date().toISOString(),
  batchManifest: manifestPath,
  concurrency,
  totals: {
    packages: results.length,
    passed: results.filter((item) => item.status === "PASS").length,
    unchanged: results.filter((item) => item.status === "SKIPPED_UNCHANGED").length,
    failed: results.filter((item) => item.status === "FAIL").length,
  },
  results,
};
const reportPath = reportArg
  ? (isAbsolute(reportArg) ? resolve(reportArg) : resolve(manifestDir, reportArg))
  : resolve(manifestDir, "cadas-batch-report.json");
await mkdir(dirname(reportPath), { recursive: true });
await writeFile(reportPath, JSON.stringify(summary, null, 2) + "\n", "utf8");
process.stdout.write(JSON.stringify(summary, null, 2) + "\n");
if (summary.totals.failed > 0) process.exitCode = 1;

async function readOptional(path: string) {
  try {
    await access(path);
    return await readFile(path);
  } catch {
    return null;
  }
}

function runGenerator(generator: string, input: string, output: string): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", generator, input, output], {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolvePromise();
      else reject(new Error("Generator exited with code " + code + (stderr ? ": " + stderr.trim() : "")));
    });
  });
}
