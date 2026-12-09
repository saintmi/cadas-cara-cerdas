import { readFile } from "node:fs/promises";

const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const headers = config.headers ?? [];
const appRule = headers.find(rule => rule.source === "/(.*)");
check(!!appRule, "A catch-all application security-header rule is required");
const values = new Map((appRule?.headers ?? []).map(item => [String(item.key).toLowerCase(), String(item.value)]));
const required = [
  ["content-security-policy", "default-src 'self'"],
  ["content-security-policy", "object-src 'none'"],
  ["content-security-policy", "frame-ancestors 'none'"],
  ["content-security-policy", "base-uri 'self'"],
  ["x-content-type-options", "nosniff"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
  ["x-frame-options", "DENY"],
  ["permissions-policy", "camera=()"],
  ["permissions-policy", "microphone=()"],
  ["permissions-policy", "geolocation=()"],
];
for (const [name, fragment] of required) {
  check((values.get(name) ?? "").includes(fragment), "Missing or weakened " + name + " directive: " + fragment);
}
const mathlive = headers.find(rule => rule.source === "/mathlive/(.*)");
const mathliveValues = new Map((mathlive?.headers ?? []).map(item => [String(item.key).toLowerCase(), String(item.value)]));
check(mathliveValues.get("access-control-allow-origin") === "*", "MathLive static assets must remain cross-origin fetchable");
check(mathliveValues.get("cross-origin-resource-policy") === "cross-origin", "MathLive static assets must retain cross-origin resource policy");
check((config.rewrites ?? []).some(rule => rule.source === "/api/:path*" && rule.destination === "/api/dispatch?__cadasPath=:path*"), "API rewrite must continue routing through the authenticated dispatcher");
if (failures.length) {
  for (const failure of failures) process.stderr.write("FAIL: " + failure + "\\n");
  process.exitCode = 1;
} else {
  process.stdout.write("VERCEL SECURITY CONFIG PASS: CSP, clickjacking, MIME, referrer, permissions, MathLive asset isolation and API dispatcher routing\\n");
}
