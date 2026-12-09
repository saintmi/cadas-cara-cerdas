import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

const htmlPath = process.argv[2] ?? process.env.CADAS_HTML ?? "/tmp/cadas-generator-output.html";
const html = await readFile(resolve(htmlPath), "utf8");
const failures = [];
const warnings = [];
function fail(message) { failures.push(message); }
function check(condition, message) { if (!condition) fail(message); }

check(/^<!doctype html>/i.test(html.trimStart()), "HTML5 doctype missing");
check(/<html\b[^>]*\blang=["']id["']/i.test(html), "Document language must be Indonesian (lang=id)");
check(/<meta\b[^>]*name=["']viewport["']/i.test(html), "Responsive viewport meta missing");
check(/<title>[^<]+<\/title>/i.test(html), "Non-empty document title missing");

const manifestMatches = [...html.matchAll(/<script\b([^>]*)id=["']cadas-manifest["']([^>]*)>([\s\S]*?)<\/script>/gi)];
check(manifestMatches.length === 1, "Exactly one canonical manifest script is required");
if (manifestMatches.length === 1) {
  const attrs = manifestMatches[0][1] + manifestMatches[0][2];
  check(/type=["']application\/cadas\+json["']/i.test(attrs), "Manifest must use application/cadas+json");
  try {
    const manifest = JSON.parse(manifestMatches[0][3]);
    const privateNames = new Set(["answer","answers","answerkey","correct","iscorrect","correctanswer","correctanswers","correctoption","correctoptions","correctoptionid","correctoptionids","correctchoice","correctchoices","expectedanswer","expectedanswers","solutionkey","scoringkey"]);
    function scan(value, path = "manifest") {
      if (Array.isArray(value)) return value.forEach((item, index) => scan(item, path + "[" + index + "]"));
      if (!value || typeof value !== "object") return;
      for (const [key, child] of Object.entries(value)) {
        const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (privateNames.has(normalized)) fail("Private answer-key field found at " + path + "." + key);
        scan(child, path + "." + key);
      }
    }
    scan(manifest);
    check(Array.isArray(manifest.questions) && manifest.questions.length > 0, "Manifest has no questions");
  } catch (error) {
    fail("Canonical manifest is not valid JSON: " + (error instanceof Error ? error.message : String(error)));
  }
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
check(scripts.length === 2, "Expected exactly two script blocks (manifest + trusted inline runtime)");
for (const [index, match] of scripts.entries()) {
  const attrs = match[1];
  if (index === 0) check(/type=["']application\/cadas\+json["']/i.test(attrs), "First script must be the inert CADAS manifest");
  else {
    check(!/\bsrc\s*=/i.test(attrs), "Runtime script must not load a remote script");
    check(!/\bon[a-z]+\s*=/i.test(match[2]), "Inline runtime must not contain HTML event-handler attributes");
  }
}
check(!/\son[a-z]+\s*=\s*["']/i.test(html), "Inline event-handler attributes are forbidden");
check(!/\b(?:href|src)\s*=\s*["']\s*javascript:/i.test(html), "javascript: URLs are forbidden");
check(!/<\s*(?:object|embed)\b/i.test(html), "Object/embed elements are forbidden");
check([...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].length === 0, "External script sources are forbidden in student packages");
for (const match of html.matchAll(/<iframe\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
  let parsed;
  try { parsed = new URL(match[1]); } catch { fail("Invalid iframe URL: " + match[1]); continue; }
  check(parsed.protocol === "https:" && parsed.hostname === "www.youtube-nocookie.com" && parsed.pathname.startsWith("/embed/"), "Only HTTPS YouTube privacy-enhanced embeds are allowed");
}
const cspMeta = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content=["']([^"']+)["'][^>]*>/i);
check(!!cspMeta, "Content-Security-Policy meta is required");
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
check(!!styleMatch, "Inline stylesheet missing");
const sha256 = (value) => createHash("sha256").update(value, "utf8").digest("base64");
if (cspMeta && scripts.length === 2 && styleMatch) {
  const policy = cspMeta[1];
  check(policy.includes("'sha256-" + sha256(scripts[1][2]) + "'"), "CSP script hash does not match generated runtime");
  check(policy.includes("'sha256-" + sha256(styleMatch[1]) + "'"), "CSP style hash does not match generated stylesheet");
  check(/default-src\s+'none'/i.test(policy), "CSP default-src must be none");
  check(/object-src\s+'none'/i.test(policy), "CSP object-src must be none");
  check(/base-uri\s+'none'/i.test(policy), "CSP base-uri must be none");
  check(/frame-src\s+https:\/\/www\.youtube-nocookie\.com/i.test(policy), "CSP must allow only the privacy-enhanced YouTube frame origin");
}
for (const warning of warnings) process.stdout.write("WARN: " + warning + "\n");
if (failures.length) {
  for (const failure of failures) process.stderr.write("FAIL: " + failure + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("STATIC HTML VALIDATION PASS: structure, manifest privacy, script surface, URL and embed allowlist\n");
}
