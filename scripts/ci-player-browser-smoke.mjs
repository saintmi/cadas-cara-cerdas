import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const modulePath = process.env.PLAYWRIGHT_MODULE;
const htmlPath = process.env.CADAS_SIMULATED_HTML ?? "/tmp/cadas-generator-output.html";
if (!modulePath) throw new Error("PLAYWRIGHT_MODULE must point to Playwright's index.mjs.");
const { chromium } = await import(pathToFileURL(resolve(modulePath)).href);
const html = await readFile(htmlPath, "utf8");
const browser = await chromium.launch({ headless: true });
const failures = [];
const observedMessages = [];
const page = await browser.newPage();
page.on("pageerror", error => failures.push(error.message));
try {
  await page.setContent(`<!doctype html><html><body><iframe id="player" title="CADAS learning player"></iframe></body></html>`);
  await page.evaluate(source => {
    window.__cadasMessages = [];
    window.addEventListener("message", event => {
      if (event.source !== document.querySelector("#player")?.contentWindow) return;
      if (typeof event.data?.type === "string" && event.data.type.startsWith("CADAS_")) {
        window.__cadasMessages.push(event.data);
      }
    });
    document.querySelector("#player").srcdoc = source;
  }, html);
  const frame = page.frameLocator("#player");
  await page.waitForFunction(() => {
    const iframeDocument = document.querySelector("#player")?.contentDocument;
    return iframeDocument?.readyState === "complete" && !!iframeDocument.querySelector(".save");
  });
  const sendInit = async resumeState => page.evaluate(state => {
    const iframe = document.querySelector("#player");
    iframe.contentWindow.postMessage({
      type: "CADAS_INIT", sessionId: "ci-session", canSubmit: true, resumeState: state
    }, "*");
  }, resumeState);
  const first = frame.locator(".card").first();
  // The generator intentionally locks the UI until it receives host initialization.
  if (!(await first.locator(".save").isDisabled())) {
    throw new Error("Player controls must remain locked until CADAS_INIT.");
  }
  await sendInit({ answers: [], drafts: {} });
  if (await first.locator(".save").isDisabled()) throw new Error("CADAS_INIT did not unlock player controls.");
  await page.evaluate(() => {
    const iframe = document.querySelector("#player");
    iframe.contentWindow.postMessage({
      type: "CADAS_DRAFTS_SYNC",
      drafts: { "DEMO-Q05": { schema_version:"cadas.free_essay.v1", revision:1, content:[{id:"b1",type:"text",text:"Draft esai tetap ada"}] } }
    }, "*");
  });

  const radio = first.locator('input[type="radio"]');
  const checkbox = first.locator('input[type="checkbox"]').first();
  if (await radio.count()) await radio.first().check();
  else if (await checkbox.count()) await checkbox.check();
  else await first.locator("input[type=number],textarea").first().fill("42");
  await first.locator(".save").click();
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_SUBMISSION"), null, { timeout: 5000 });
  observedMessages.push(...await page.evaluate(() => window.__cadasMessages));
  const submission = observedMessages.find(message => message.type === "CADAS_SUBMISSION");
  if (!submission || submission.questionId !== "DEMO-Q01" || submission.response?.selectedOption !== "A") {
    throw new Error("Player did not emit the expected first-answer submission payload.");
  }
  await page.evaluate(() => document.querySelector("#player").contentWindow.postMessage({
    type: "CADAS_ASSESSMENT_RESULT",
    questionId: "DEMO-Q01",
    assessment: { outcome: "incorrect", rationale: { feedback: "Belum tepat. Coba lagi." } },
    aiEvaluation: null,
  }, "*"));
  await frame.locator('.card[data-index="0"] .feedback').getByText("Belum tepat. Coba lagi.").waitFor();
  await radio.nth(1).check();
  await first.locator(".save").click();
  await page.waitForFunction(() => window.__cadasMessages.filter(message => message.type === "CADAS_SUBMISSION" && message.questionId === "DEMO-Q01").length === 2, null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#player").contentWindow.postMessage({
    type: "CADAS_ASSESSMENT_RESULT",
    questionId: "DEMO-Q01",
    assessment: { outcome: "correct", rationale: { feedback: "Benar." } },
    aiEvaluation: null,
  }, "*"));
  await frame.locator('.card[data-index="0"] .feedback').getByText("Benar.").waitFor();

  // A separate new unsaved response is checkpointed, matching real resume semantics.
  const second = frame.locator('.card[data-index="1"]');
  await second.locator('input[type="number"]').fill("42");
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_CHECKPOINT" && message.drafts?.["DEMO-Q02"]?.draftText === "42" && message.drafts?.["DEMO-Q05"]?.schema_version === "cadas.free_essay.v1"), null, { timeout: 5000 });
  observedMessages.push(...await page.evaluate(() => window.__cadasMessages));
  const checkpoint = observedMessages.filter(message => message.type === "CADAS_CHECKPOINT").at(-1);
  if (!checkpoint?.drafts || checkpoint.drafts["DEMO-Q02"]?.draftText !== "42" || checkpoint.drafts["DEMO-Q05"]?.schema_version !== "cadas.free_essay.v1") {
    throw new Error("Player did not emit the expected unsaved numeric draft checkpoint.");
  }

  await sendInit({
    answers: [{ question_id: "DEMO-Q01", response: { selectedOption: "A" } }],
    drafts: { "DEMO-Q02": { draftText: "42" } }
  });
  await frame.getByText(/dipulihkan|tersimpan/i).first().waitFor({ timeout: 3000 });
  const restored = await first.locator('input[type="radio"]:checked').getAttribute("value");
  const restoredDraft = await second.locator('input[type="number"]').inputValue();
  if (restored !== "A" || restoredDraft !== "42") {
    throw new Error(`Resume did not restore submitted answer and unsaved draft into UI (answer=${restored}, draft=${restoredDraft}).`);
  }

  await frame.locator("#complete").click();
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_COMPLETE"), null, { timeout: 5000 });
  observedMessages.push(...await page.evaluate(() => window.__cadasMessages));
  if (failures.length) throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({ status: "PASS", checks: [
    "locked-before-init", "init-unlocks", "answer-submission-payload", "immediate-feedback", "same-item-correction-retry",
    "autosave-checkpoint-payload", "resume-restores-answer-and-draft",
    "completion-bridge", "no-page-errors",
  ] }, null, 2));
} catch (error) {
  const messages = await page.evaluate(() => window.__cadasMessages ?? []).catch(() => []);
  console.error(JSON.stringify({ error: error instanceof Error ? error.message : String(error), observedMessages: messages, pageErrors: failures }, null, 2));
  throw error;
} finally {
  await browser.close();
}

