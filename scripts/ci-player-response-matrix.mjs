import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const modulePath = process.env.PLAYWRIGHT_MODULE;
const htmlPath = process.env.CADAS_RESPONSE_MATRIX_HTML ?? "/tmp/cadas-response-matrix.html";
if (!modulePath) throw new Error("PLAYWRIGHT_MODULE must point to Playwright's index.mjs.");
const { chromium } = await import(pathToFileURL(resolve(modulePath)).href);
const html = await readFile(htmlPath, "utf8");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));
const expected = [
  ["MATRIX-SINGLE", { selectedOption: "B" }],
  ["MATRIX-MULTI", { selectedOptions: ["A", "B"] }],
  ["MATRIX-SHORT", { text: "jawaban singkat" }],
  ["MATRIX-NUMERIC", { value: "125" }],
  ["MATRIX-BOOLEAN", { value: false }],
  ["MATRIX-MATCH", { matches: { L1: "R1" } }],
  ["MATRIX-ORDER", { order: ["B", "A"] }],
];
try {
  await page.setContent('<!doctype html><iframe id="player" title="CADAS response matrix"></iframe>');
  await page.evaluate(source => { document.querySelector("#player").srcdoc = source; }, html);
  const frame = page.frameLocator("#player");
  await page.waitForFunction(() => document.querySelector("#player")?.contentDocument?.querySelectorAll(".card").length === 7);
  await page.evaluate(() => {
    document.querySelector("#player").contentWindow.postMessage({
      type: "CADAS_INIT", sessionId: "ci-matrix", canSubmit: true, resumeState: { answers: [], drafts: {} }
    }, "*");
    window.__matrixMessages = [];
    window.addEventListener("message", event => {
      if (event.source === document.querySelector("#player")?.contentWindow && event.data?.type === "CADAS_SUBMISSION") {
        window.__matrixMessages.push(event.data);
      }
    });
  });
  const interactions = [
    async card => card.locator('input[type="radio"]').nth(1).check(),
    async card => { await card.locator('input[type="checkbox"]').nth(0).check(); await card.locator('input[type="checkbox"]').nth(1).check(); },
    async card => card.locator("textarea").fill("jawaban singkat"),
    async card => card.locator('input[type="number"]').fill("125"),
    async card => card.locator('input[type="radio"][value="false"]').check(),
    async card => card.locator("textarea").fill("L1=R1"),
    async card => card.locator("textarea").fill("B\\nA"),
  ];
  for (let i = 0; i < expected.length; i++) {
    const [questionId, response] = expected[i];
    const card = frame.locator(".card").nth(i);
    await interactions[i](card);
    await card.locator(".save").click();
    await page.waitForFunction(({ id, count }) => window.__matrixMessages.filter(message => message.questionId === id).length === count,
      { id: questionId, count: 1 }, { timeout: 4000 });
    const actual = await page.evaluate(id => window.__matrixMessages.find(message => message.questionId === id)?.response, questionId);
    if (JSON.stringify(actual) !== JSON.stringify(response)) {
      throw new Error(questionId + " payload mismatch: " + JSON.stringify(actual) + " expected " + JSON.stringify(response));
    }
  }
  if (errors.length) throw new Error(errors.join("\\n"));
  console.log(JSON.stringify({ status: "PASS", responseTypes: expected.map(([id]) => id), checks: expected.length }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.stack : String(error));
  throw error;
} finally {
  await browser.close();
}
