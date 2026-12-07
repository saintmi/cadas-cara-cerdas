import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFile } from "node:fs/promises";

const modulePath = process.env.PLAYWRIGHT_MODULE;
if (!modulePath) throw new Error("PLAYWRIGHT_MODULE must point to Playwright's index.mjs.");
const { chromium } = await import(pathToFileURL(resolve(modulePath)).href);
const config = JSON.parse(await readFile("vercel.json", "utf8"));
const csp = config.headers?.flatMap((x) => x.headers ?? []).find((x) => x.key.toLowerCase() === "content-security-policy")?.value ?? "";
for (const directive of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'", "frame-src 'self' blob: https:"]) {
  if (!csp.includes(directive)) throw new Error(`Missing CSP directive: ${directive}`);
}
for (const key of ["X-Content-Type-Options", "Referrer-Policy", "X-Frame-Options", "Permissions-Policy"]) {
  if (!config.headers?.some((entry) => entry.headers?.some((header) => header.key.toLowerCase() === key.toLowerCase()))) {
    throw new Error(`Missing browser security header: ${key}`);
  }
}

const server = spawn("npm", ["run", "preview", "--", "--host", "127.0.0.1", "--port", "4173", "--strictPort"], { stdio: "ignore" });
const browser = await chromium.launch({ headless: true });
const results = [];
const errors = [];
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch("http://127.0.0.1:4173");
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  if (!ready) throw new Error("Vite preview did not become ready.");
  for (const viewport of [{ name: "desktop", width: 1365, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (error) => errors.push(`${viewport.name}: ${error.message}`));
    await page.route("**/api/auth/**", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ session: null, user: null }) });
      } else {
        await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ message: "Invalid credentials", code: "INVALID_EMAIL_OR_PASSWORD" }) });
      }
    });
    await page.route("**/api/me", (route) => route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "unauthorized" }) }));
    await page.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Masuk ke CADAS" }).waitFor();
    const student = page.getByRole("tab", { name: "Siswa" });
    const adult = page.getByRole("tab", { name: "Guru / Admin / Orang Tua" });
    if (await student.getAttribute("aria-selected") !== "true") throw new Error("Student login must be the default mode.");
    await adult.click();
    if (await adult.getAttribute("aria-selected") !== "true" || await page.locator("#identifier").getAttribute("type") !== "email") throw new Error("Adult login mode is not correctly selected.");
    await adult.press("Enter").catch(() => {});
    await student.click();
    if (await page.locator("#identifier").getAttribute("type") !== "text") throw new Error("Student login must accept username/code, not email.");
    const bounds = await page.locator(".login-card").boundingBox();
    if (!bounds || bounds.x < 0 || bounds.x + bounds.width > viewport.width + 1) throw new Error(`${viewport.name} login card overflows the viewport.`);
    if (!(await page.getByRole("button", { name: "Masuk" }).isDisabled())) throw new Error("Login button must be disabled until credentials are entered.");
    await page.locator("#identifier").fill("<img src=x onerror=alert(1)>");
    await page.locator("#password").fill("invalid-password");
    await page.getByRole("button", { name: "Masuk" }).click();
    await page.getByRole("alert").waitFor();
    if (await page.locator("img[src='x']").count()) throw new Error("Login input was rendered as HTML (possible reflected XSS).");
    results.push({ viewport: viewport.name, roleSwitch: "PASS", fieldSemantics: "PASS", responsiveBounds: "PASS", emptySubmitGuard: "PASS", genericLoginError: "PASS", reflectedXssProbe: "PASS" });
    await page.close();
  }
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(JSON.stringify({ browser: "Chromium", results, securityHeadersConfig: "PASS", pageErrors: errors }, null, 2));
} finally {
  await browser.close();
  server.kill("SIGTERM");
}
