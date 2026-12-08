import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.PLAYWRIGHT_MODULE;
if (!modulePath) throw new Error("PLAYWRIGHT_MODULE must point to Playwright's index.mjs.");
const { chromium } = await import(pathToFileURL(resolve(modulePath)).href);
const distRoot = resolve("dist");
await stat(resolve(distRoot, "mathlive/0.111.4/mathlive.min.js"));
await stat(resolve(distRoot, "cadas-free-essay-composer.v1.js"));

const mime = {
  ".js":"text/javascript; charset=utf-8",
  ".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",
  ".woff2":"font/woff2",
  ".woff":"font/woff",
  ".mp3":"audio/mpeg",
  ".wav":"audio/wav",
  ".svg":"image/svg+xml",
  ".json":"application/json; charset=utf-8"
};
let appOrigin = "";
let contentOrigin = "";
const parentHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Composer host test</title></head><body><iframe id="player" title="Essay player" sandbox="allow-scripts allow-forms allow-same-origin" src="${contentOrigin}/lesson.html"></iframe><script>
window.__cadasMessages = [];
const frame = document.getElementById("player");
window.__contentOrigin = "${contentOrigin}";
window.addEventListener("message", event => {
  if (event.source !== frame.contentWindow || event.origin !== "${contentOrigin}") return;
  if (event.data && typeof event.data.type === "string") window.__cadasMessages.push(event.data);
});
frame.addEventListener("load", () => {
  frame.contentWindow.postMessage({
    type:"CADAS_INIT",sessionId:"7b7c9c66-94a5-4b8f-83c2-5d9c5b2d33f1",canSubmit:true,
    resumeState:{answers:[],events:[],drafts:{}}
  },"${contentOrigin}");
});
</script></body></html>`;
const contentHtml = () => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script defer src="${appOrigin}/mathlive/0.111.4/mathlive.min.js"></script>
<script defer src="${appOrigin}/cadas-free-essay-composer.v1.js" data-app-origin="${appOrigin}"></script>
</head><body><main><h1>Uji Composer</h1><article class="card"><p>Jelaskan langkah penyelesaian.</p><div data-cadas-essay-composer data-question-id="ESSAY-Q01"></div></article><button id="complete" type="button">Selesai</button></main></body></html>`;

const appServer = createServer(async (req,res) => {
  const pathname = new URL(req.url || "/", "http://localhost").pathname;
  if (pathname === "/__composer_test__") {
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(parentHtml());return;
  }
  const file = resolve(distRoot, "." + decodeURIComponent(pathname));
  if (file !== distRoot && !file.startsWith(distRoot + sep)) { res.writeHead(403);res.end();return; }
  try {
    const body = await readFile(file);
    const headers = {"Content-Type":mime[extname(file)] || "application/octet-stream"};
    if (pathname.startsWith("/mathlive/")) {
      headers["Access-Control-Allow-Origin"]="*";
      headers["Cross-Origin-Resource-Policy"]="cross-origin";
      headers["Cache-Control"]="public, max-age=31536000, immutable";
    }
    res.writeHead(200,headers);res.end(body);
  } catch { res.writeHead(404);res.end("not_found"); }
});
const contentServer = createServer((req,res) => {
  if (new URL(req.url || "/", "http://localhost").pathname !== "/lesson.html") { res.writeHead(404);res.end();return; }
  res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(contentHtml());
});
const listen = server => new Promise(resolveListen => server.listen(0,"127.0.0.1",()=>resolveListen(server.address().port)));
const appPort = await listen(appServer);
const contentPort = await listen(contentServer);
appOrigin = "http://127.0.0.1:" + appPort;
contentOrigin = "http://127.0.0.1:" + contentPort;

const browser = await chromium.launch({headless:true});
const failures = [];
const badAssets = [];
try {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.on("pageerror",error=>failures.push(error.message));
  page.on("response",response=>{
    if (response.url().includes("/mathlive/") && response.status() >= 400) badAssets.push({url:response.url(),status:response.status()});
  });
  await page.goto(appOrigin + "/__composer_test__");
  const frame = page.frameLocator("#player");
  await frame.locator("[data-cadas-essay-composer-root]").waitFor({timeout:10000});
  await frame.locator('textarea[aria-label="Paragraf jawaban 1"]').fill("Saya sederhanakan persamaan terlebih dahulu.");
  await page.waitForFunction(() => window.__cadasMessages.some(message =>
    message.type === "CADAS_CHECKPOINT" && message.drafts?.["ESSAY-Q01"]?.schema_version === "cadas.free_essay.v1"
  ),null,{timeout:5000});
  await page.evaluate(() => {
    const frame = document.getElementById("player");
    frame.contentWindow.postMessage({
      type:"CADAS_DRAFTS_SYNC",
      drafts:{
        "ESSAY-Q01":{schema_version:"cadas.free_essay.v1",revision:1,content:[{id:"p1",type:"text",text:"Saya sederhanakan persamaan terlebih dahulu."}]},
        "OTHER-Q":{draftText:"Draft soal lain tetap utuh"}
      }
    },window.__contentOrigin);
  });
  await frame.getByRole("button",{name:"+ Rumus"}).click();
  const math = frame.locator("math-field").first();
  await math.waitFor();
  await math.evaluate(element => {
    element.value = "3(x+2)=21";
    element.dispatchEvent(new Event("input",{bubbles:true,composed:true}));
  });
  await page.waitForFunction(() => window.__cadasMessages.some(message =>
    message.type === "CADAS_CHECKPOINT" &&
    message.drafts?.["ESSAY-Q01"]?.content?.some(block => block.type === "math" && block.latex === "3(x+2)=21") &&
    message.drafts?.["OTHER-Q"]?.draftText === "Draft soal lain tetap utuh"
  ),null,{timeout:5000});
  const keyboardPolicy = await math.getAttribute("math-virtual-keyboard-policy");
  if (keyboardPolicy !== "sandboxed") throw new Error("MathLive virtual keyboard is not configured for the iframe sandbox.");
  await math.click();
  const keyboardState = await math.evaluate(async element => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (window.mathVirtualKeyboard?.visible) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return {
      visible: Boolean(window.mathVirtualKeyboard?.visible),
      hasKeyboard: Boolean(window.mathVirtualKeyboard),
      hasLocalMathLive: Boolean(window.MathLive?.initVirtualKeyboardInCurrentBrowsingContext),
      maxTouchPoints: navigator.maxTouchPoints,
      coarsePointer: window.matchMedia("(pointer: coarse)").matches,
      policy: element.mathVirtualKeyboardPolicy
    };
  });
  if (!keyboardState.visible) throw new Error("MathLive virtual keyboard did not open inside the sandboxed mobile iframe: " + JSON.stringify(keyboardState));
  await frame.getByRole("button",{name:"Papan rumus"}).click();
  const keyboardHidden = await math.evaluate(() => !window.mathVirtualKeyboard?.visible);
  if (!keyboardHidden) throw new Error("MathLive keyboard toggle did not close the local virtual keyboard.");
  await frame.getByRole("button",{name:"Kirim jawaban esai"}).click();
  await page.waitForFunction(() => window.__cadasMessages.some(message =>
    message.type === "CADAS_SUBMISSION" && message.questionId === "ESSAY-Q01"
  ),null,{timeout:5000});
  const messages = await page.evaluate(() => window.__cadasMessages);
  const submission = messages.find(message => message.type === "CADAS_SUBMISSION");
  if (submission.response?.content?.length !== 2 ||
      submission.response.content[1]?.latex !== "3(x+2)=21") {
    throw new Error("Submission payload did not preserve ordered text and raw LaTeX blocks.");
  }
  await page.evaluate(() => {
    const frame = document.getElementById("player");
    frame.contentWindow.postMessage({
      type:"CADAS_ASSESSMENT_RESULT",
      questionId:"ESSAY-Q01",
      result:{status:"assessed",feedback:"Penalaran dan hasil akhir sesuai dengan rubrik."}
    },window.__contentOrigin);
  });
  const feedback = frame.locator(".cadas-essay-feedback");
  await feedback.waitFor({state:"visible",timeout:5000});
  if (!(await feedback.textContent()).includes("Penalaran dan hasil akhir")) {
    throw new Error("Composer did not render the server-validated essay feedback.");
  }
  await page.evaluate(() => {
    const frame = document.getElementById("player");
    frame.contentWindow.postMessage({
      type:"CADAS_ASSESSMENT_RESULT",
      questionId:"ESSAY-Q01",
      result:{status:"needs_review",reviewReason:"Ambiguous notation."}
    },window.__contentOrigin);
  });
  if (!(await feedback.textContent()).includes("memerlukan pemeriksaan guru")) {
    throw new Error("Composer did not render the safe teacher-review state.");
  }
  if (badAssets.length) throw new Error("MathLive static assets failed: " + JSON.stringify(badAssets));
  if (failures.length) throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({status:"PASS",checks:[
    "MathLive runtime served from first-party app origin",
    "Mathfield custom element initialized in sandboxed iframe",
    "touch viewport and sandboxed virtual keyboard policy",
    "text/math block autosave through CADAS_CHECKPOINT",
    "ordered text and raw LaTeX submission through CADAS_SUBMISSION",\n    "server assessment feedback and teacher-review state rendered in composer",
    "no failed MathLive asset requests",
    "no browser page errors"
  ]},null,2));
} catch(error) {
  console.error(JSON.stringify({error:error instanceof Error?error.message:String(error),pageErrors:failures,failedAssets:badAssets},null,2));
  throw error;
} finally {
  await browser.close();
  await new Promise(resolveClose=>appServer.close(resolveClose));
  await new Promise(resolveClose=>contentServer.close(resolveClose));
}
