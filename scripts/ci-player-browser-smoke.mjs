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
try {
  const page = await browser.newPage();
  const outgoing = [];
  page.on("pageerror", error => failures.push(error.message));
  await page.exposeFunction("__cadasCapture", message => outgoing.push(message));
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    window.addEventListener("message", event => {
      if (event.data?.type?.startsWith("CADAS_")) {
        window.__cadasMessages = window.__cadasMessages ?? [];
        window.__cadasMessages.push(event.data);
        window.__cadasCapture(event.data);
      }
    });
  });
  const initiallyDisabled = await page.locator(".save").first().isDisabled();
  if (!initiallyDisabled) throw new Error("Player controls must remain locked until CADAS_INIT.");
  await page.evaluate(() => window.dispatchEvent(new MessageEvent("message", {
    data: { type: "CADAS_INIT", sessionId: "ci-session", canSubmit: true, resumeState: { answers: [], drafts: {} } },
    source: window,
  })));
  if (await page.locator(".save").first().isDisabled()) throw new Error("CADAS_INIT did not unlock player controls.");
  const questionCount = await page.locator(".card").count();
  if (questionCount < 1) throw new Error("Generated HTML contains no questions.");
  const first = page.locator(".card").first();
  const radio = first.locator('input[type="radio"]').first();
  const checkbox = first.locator('input[type="checkbox"]').first();
  if (await radio.count()) await radio.check();
  else if (await checkbox.count()) await checkbox.check();
  else await first.locator("input[type=number],textarea").first().fill("42");
  await first.locator(".save").click();
  await page.waitForFunction(() => window.__cadasMessages?.some(message => message.type === "CADAS_SUBMISSION"), null, { timeout: 3000 });
  if (!outgoing.some(message => message.type === "CADAS_SUBMISSION")) {
    throw new Error("Saving an answer did not emit CADAS_SUBMISSION.");
  }
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await page.waitForFunction(() => window.__cadasMessages?.some(message => message.type === "CADAS_CHECKPOINT"), null, { timeout: 3000 });
  if (!outgoing.some(message => message.type === "CADAS_CHECKPOINT")) {
    throw new Error("Draft persistence did not emit CADAS_CHECKPOINT.");
  }
  await page.evaluate(() => window.dispatchEvent(new MessageEvent("message", {
    data: { type: "CADAS_INIT", sessionId: "ci-session", canSubmit: true,
      resumeState: { answers: [{ question_id: "DEMO-Q01", response: { selectedOption: "A" } }], drafts: {} } },
    source: window,
  })));
  await page.getByText(/dipulihkan|tersimpan/i).first().waitFor({ timeout: 2000 });
  const restored = await page.locator('.card[data-index="0"] input[type="radio"]:checked').getAttribute("value");
  if (restored !== "A") throw new Error("Resume did not restore the saved answer into the player UI.");
  await page.locator("#complete").click();
  await page.waitForFunction(() => window.__cadasMessages?.some(message => message.type === "CADAS_COMPLETE"), null, { timeout: 3000 });
  if (!outgoing.some(message => message.type === "CADAS_COMPLETE")) {
    throw new Error("Completing the player did not emit CADAS_COMPLETE.");
  }
  if (failures.length) throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({ status: "PASS", questionCount, checks: [
    "locked-before-init", "init-unlocks", "answer-submission-bridge",
    "checkpoint-bridge", "resume-init", "completion-bridge", "no-page-errors",
  ] }, null, 2));
} finally {
  await browser.close();
}
