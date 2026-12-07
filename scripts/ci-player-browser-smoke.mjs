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
  await page.waitForFunction(() => !!document.querySelector("#player")?.contentDocument?.querySelector(".save"));
  const initiallyDisabled = await frame.locator(".save").first().isDisabled();
  if (!initiallyDisabled) throw new Error("Player controls must remain locked until CADAS_INIT.");
  const sendInit = async resumeState => page.evaluate(state => {
    const iframe = document.querySelector("#player");
    iframe.contentWindow.postMessage({
      type: "CADAS_INIT", sessionId: "ci-session", canSubmit: true, resumeState: state
    }, "*");
  }, resumeState);
  await sendInit({ answers: [], drafts: {} });
  if (await frame.locator(".save").first().isDisabled()) throw new Error("CADAS_INIT did not unlock player controls.");
  const questionCount = await frame.locator(".card").count();
  if (questionCount < 1) throw new Error("Generated HTML contains no questions.");
  const first = frame.locator(".card").first();
  const radio = first.locator('input[type="radio"]').first();
  const checkbox = first.locator('input[type="checkbox"]').first();
  if (await radio.count()) await radio.check();
  else if (await checkbox.count()) await checkbox.check();
  else await first.locator("input[type=number],textarea").first().fill("42");
  await first.locator(".save").click();
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_SUBMISSION"), null, { timeout: 5000 });
  outgoing.push(...await page.evaluate(() => window.__cadasMessages));
  await frame.locator(".card").first().evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_CHECKPOINT"), null, { timeout: 5000 });
  outgoing.push(...await page.evaluate(() => window.__cadasMessages));
  await sendInit({ answers: [{ question_id: "DEMO-Q01", response: { selectedOption: "A" } }], drafts: {} });
  await frame.getByText(/dipulihkan|tersimpan/i).first().waitFor({ timeout: 3000 });
  const restored = await frame.locator('.card[data-index="0"] input[type="radio"]:checked').getAttribute("value");
  if (restored !== "A") throw new Error("Resume did not restore the saved answer into the player UI.");
  await frame.locator("#complete").click();
  await page.waitForFunction(() => window.__cadasMessages.some(message => message.type === "CADAS_COMPLETE"), null, { timeout: 5000 });
  outgoing.push(...await page.evaluate(() => window.__cadasMessages));
  if (failures.length) throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({ status: "PASS", questionCount, checks: [
    "locked-before-init", "init-unlocks", "answer-submission-bridge",
    "checkpoint-bridge", "resume-init", "completion-bridge", "no-page-errors",
  ] }, null, 2));
} finally {
  await browser.close();
}
