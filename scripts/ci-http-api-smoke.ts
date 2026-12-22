import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { Pool } from "pg";
import { auth } from "../src/lib/auth.js";
import { dispatchApiRequest } from "../src/lib/api-router.js";
import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";

const ownerUrl = process.env.DATABASE_URL;
const runtimeUrl = process.env.CADAS_RUNTIME_DATABASE_URL;
const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;
const baseUrl = process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:3000";
if (!ownerUrl || !runtimeUrl || !provisioningSecret) throw new Error("CI database/runtime/auth secrets are required.");
const owner = new Pool({ connectionString: ownerUrl });
const password = "CADAS-HTTP-CI-Strong-Password-2026!";
const suffix = randomUUID().replaceAll("-", "").slice(0, 10);
const ids = {
  admin: randomUUID(), teacher: randomUUID(), student: randomUUID(), guardian: randomUUID(), academic: randomUUID(),
  subject: randomUUID(), level: "", program: randomUUID(), classId: randomUUID(), competency: randomUUID(),
  packageId: randomUUID(), versionId: randomUUID(), draftVersionId: randomUUID(), assignment: randomUUID(), assignmentConcurrent: randomUUID(), assignmentDraft: randomUUID(),
  registeredPackageId: "", registeredVersionId: "", registeredAssignment: randomUUID(), registeredCompetencyId: randomUUID(),
  bridgePackageId: randomUUID(), bridgeVersionId: randomUUID(), bridgeAssignmentId: randomUUID(), bridgeCompetencyId: randomUUID(), trialVersionId: randomUUID(),
};
const extraFixtureAssignmentIds: string[] = [];
const extraFixturePackageVersionIds: string[] = [];
const extraFixturePackageIds: string[] = [];
const studentHtmlFixture = [
  "<!doctype html>",
  '<html lang="id"><head><meta charset="utf-8"><title>CI Immutable Student Artifact</title></head><body>',
  '<main><h1>CI Student Material</h1><p>Immutable HTML fixture for hash-bound session lifecycle.</p></main>',
  '<script>window.addEventListener("message",event=>{if(event.source!==parent||event.data?.type!=="CI_TEST_CHECKPOINT")return;parent.postMessage({type:"CADAS_CHECKPOINT",drafts:{Q01:{selectedOption:"A"}}},event.origin);});</script>',
  "</body></html>",
].join("\\n");
const studentHtmlSha256 = createHash("sha256").update(studentHtmlFixture, "utf8").digest("hex");
let registeredHtmlManifest: any;
const g05FixtureRoot = resolve("scripts/fixtures/g05-m01");
const g05Provenance = JSON.parse(readFileSync(resolve(g05FixtureRoot, "package-provenance.json"), "utf8"));
const g05SessionIndex = JSON.parse(readFileSync(resolve(g05FixtureRoot, "session-index.json"), "utf8"));
const g05SessionIndexBytes = readFileSync(resolve(g05FixtureRoot, "session-index.json"));
const g05SessionIndexSha256 = createHash("sha256").update(g05SessionIndexBytes).digest("hex");
assert(g05SessionIndexSha256 === g05Provenance.sessionIndexSha256, "G05 session index hash matches provenance");
const g05SessionBytes = new Map<string, Buffer>();
for (const session of g05Provenance.sessions as Array<{ sessionId: string; file: string; contentSha256: string }>) {
  const bytes = readFileSync(resolve(g05FixtureRoot, session.file));
  const actualHash = createHash("sha256").update(bytes).digest("hex");
  assert(actualHash === session.contentSha256, `G05 retained fixture hash matches provenance for ${session.sessionId}`);
  g05SessionBytes.set(session.sessionId, bytes);
}
assert(g05Provenance.academicStatus === "DRAFT_AKADEMIK_REVIEW_REQUIRED", "G05 fixture remains explicitly draft-only");
assert(g05SessionIndex.chapterCode === "G05-M01" && g05SessionIndex.count === 3, "G05 session index identifies the three-session draft");
assert(g05SessionIndex.sessions.length === 3 && g05Provenance.sessions.length === 3, "G05 fixture inventory is exactly O1/O2/O3");
assert(g05SessionIndex.sessions.every((entry: {sessionId:string;file:string;contentSha256:string}, index: number) =>
  entry.sessionId === g05Provenance.sessions[index]?.sessionId &&
  entry.file === g05Provenance.sessions[index]?.file &&
  entry.contentSha256 === g05Provenance.sessions[index]?.contentSha256
), "G05 session index entries match App fixture provenance exactly");
const registeredHtmlFixture = g05SessionBytes.get("M01-C1-O1")!.toString("utf8");
const canonicalManifestMarker = '<script id="cadas-manifest" type="application/cadas+json">';
const canonicalManifestStart = registeredHtmlFixture.indexOf(canonicalManifestMarker);
const canonicalManifestEnd = registeredHtmlFixture.indexOf("</script>", canonicalManifestStart + canonicalManifestMarker.length);
assert(canonicalManifestStart >= 0 && canonicalManifestEnd > canonicalManifestStart, "retained G05-M01 O1 embeds exactly one canonical student manifest");
assert(registeredHtmlFixture.indexOf(canonicalManifestMarker, canonicalManifestStart + canonicalManifestMarker.length) < 0, "retained G05-M01 O1 has no duplicate canonical manifest");
registeredHtmlManifest = JSON.parse(registeredHtmlFixture.slice(canonicalManifestStart + canonicalManifestMarker.length, canonicalManifestEnd));
const registeredPackageCode = registeredHtmlManifest.packageCode as string;
assert(registeredHtmlManifest.competencies?.length === 1, "G05 O1 canonical manifest declares one mapped competency");
assert(registeredHtmlManifest.questions?.some((question: any) => question.id === "QREG1"), "G05 O1 canonical manifest includes guided-response question QREG1");
const registeredHtmlSha256 = createHash("sha256").update(registeredHtmlFixture, "utf8").digest("hex");
const tamperedG05Fixture = Buffer.from(registeredHtmlFixture, "utf8");
tamperedG05Fixture[tamperedG05Fixture.length - 1] ^= 1;
const registeredContentUri = "http://127.0.0.1:3000/ci-registered-material.html";
const tamperedContentUri = "http://127.0.0.1:3000/ci-registered-material-tampered.html";
const users = [
  { key: "admin", role: "super_admin", name: "CI Super Admin", email: `ci-admin-${suffix}@example.test` },
  { key: "teacher", role: "teacher", name: "CI Teacher", email: `ci-teacher-${suffix}@example.test` },
  { key: "student", role: "student", name: "CI Student", email: `ci-student-${suffix}@example.test`, username: `ci-${suffix}` },
  { key: "guardian", role: "guardian", name: "CI Guardian", email: `ci-guardian-${suffix}@example.test` },
  { key: "academic", role: "academic", name: "CI Academic", email: `ci-academic-${suffix}@example.test` },
] as const;
const authIds: string[] = [];
let server: ReturnType<typeof createServer> | undefined;
let createdAcademicLevel = false;
const cookies: Record<string, string> = {};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`HTTP API BACKTEST FAILED: ${message}`);
}
function responseCookie(response: Response): string {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const setCookies = headers.getSetCookie?.() ?? [response.headers.get("set-cookie") ?? ""];
  return setCookies.map(x => x.split(";")[0]).filter(Boolean).join("; ");
}
async function api(path: string, cookie: string, body?: unknown, method = body === undefined ? "GET" : "POST") {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      origin: baseUrl,
      "x-forwarded-for": "203.0.113.20",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data: any = await response.json().catch(() => ({}));
  return { status: response.status, data };
}
async function login(key: keyof typeof cookies, user: typeof users[number]) {
  const student = "username" in user;
  const response = await fetch(`${baseUrl}/api/auth/sign-in/${student ? "username" : "email"}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: baseUrl, "x-forwarded-for": "203.0.113.20" },
    body: JSON.stringify({ [student ? "username" : "email"]: student ? user.username : user.email, password }),
  });
  assert(response.ok, `${user.role} sign-in returned ${response.status}: ${await response.text()}`);
  cookies[key] = responseCookie(response);
  assert(!!cookies[key], `${user.role} sign-in did not issue a session cookie`);
}
async function createAuthUsers() {
  for (const user of users) {
    const created = await auth.api.signUpEmail({
      headers: new Headers({ "x-cadas-provisioning-key": provisioningSecret! }),
      body: { name: user.name, email: user.email, password, ...("username" in user ? { username: user.username } : {}) },
    });
    authIds.push(created.user.id);
    const appId = ids[user.key];
    await owner.query(
      `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
       VALUES($1,'better-auth',$2,$3,$4,$5,'active')`,
      [appId, created.user.id, user.email, user.name, user.role],
    );
  }
  await owner.query("INSERT INTO cadas.teacher_profiles(user_id) VALUES($1)", [ids.teacher]);
  await owner.query("INSERT INTO cadas.student_profiles(user_id,student_code) VALUES($1,$2)", [ids.student, `CI-${suffix.toUpperCase()}`]);
  await owner.query("INSERT INTO cadas.guardian_profiles(user_id) VALUES($1)", [ids.guardian]);
  await owner.query("INSERT INTO cadas.academic_profiles(user_id) VALUES($1)", [ids.academic]);
}
async function seedLearningFixture() {
  await owner.query("INSERT INTO cadas.subjects(id,code,name) VALUES($1,$2,'CI HTTP Mathematics')", [ids.subject, `CI-HTTP-${suffix}`]);
  const level = await owner.query("SELECT id FROM cadas.academic_levels ORDER BY education_level,grade LIMIT 1");
  if (level.rowCount) ids.level = level.rows[0].id as string;
  else {
    ids.level = randomUUID();
    await owner.query("INSERT INTO cadas.academic_levels(id,education_level,grade) VALUES($1,'SD',4)", [ids.level]);
    createdAcademicLevel = true;
  }
  await owner.query("INSERT INTO cadas.programs(id,code,name,program_type) VALUES($1,$2,'CI HTTP Program','regular')", [ids.program, `CI-PROG-${suffix}`]);
  await owner.query(
    `INSERT INTO cadas.classes(id,code,name,program_id,subject_id,academic_level_id,status)
     VALUES($1,$2,'CI HTTP Class',$3,$4,$5,'active')`,
    [ids.classId, `CI-CLASS-${suffix}`, ids.program, ids.subject, ids.level],
  );
  await owner.query("INSERT INTO cadas.class_members(class_id,student_user_id) VALUES($1,$2)", [ids.classId, ids.student]);
  await owner.query("INSERT INTO cadas.class_teachers(class_id,teacher_user_id) VALUES($1,$2)", [ids.classId, ids.teacher]);
  await owner.query("INSERT INTO cadas.guardian_students(guardian_user_id,student_user_id,relationship) VALUES($1,$2,'parent')", [ids.guardian, ids.student]);
  await owner.query("INSERT INTO cadas.competencies(id,code,subject_id,academic_level_id,name) VALUES($1,$2,$3,$4,'CI HTTP Number Sense')", [ids.competency, `CI-HTTP-COMP-${suffix}`, ids.subject, ids.level]);
  await owner.query("INSERT INTO cadas.learning_packages(id,package_code,subject_id,academic_level_id,title) VALUES($1,$2,$3,$4,'CI HTTP Package')", [ids.packageId, `CI-HTTP-PKG-${suffix}`, ids.subject, ids.level]);
  const manifest = {
    schemaVersion: "1.0", packageCode: `CI-HTTP-PKG-${suffix}`, version: "1.0.0", packageType: "core_learning",
    competencies: [ids.competency],
    questions: [
      { id: "Q01", responseType: "single_choice", prompt: "CI question 1", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }] },
      { id: "Q02", responseType: "multiple_choice", prompt: "CI question 2", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }, { id: "C", text: "C" }] },
      { id: "Q03", responseType: "numeric", prompt: "CI question 3" },
      { id: "Q08", responseType: "long_text", prompt: "CI written response" },
    ],
  };
  await owner.query(
    `INSERT INTO cadas.package_versions(id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status,published_at)
     VALUES($1,$2,'1.0.0','core_learning',$3::jsonb,'http://127.0.0.1:3000/ci-material.html',$4,'published',now())`,
    [ids.versionId, ids.packageId, JSON.stringify(manifest), studentHtmlSha256],
  );
  const rubrics: Array<[string, Record<string, unknown>]> = [
    ["Q01", { maxScore: 10, correctOptionIds: ["B"] }],
    ["Q02", { maxScore: 8, correctOptionIds: ["A", "B"], partialCredit: true }],
    ["Q03", { maxScore: 4, numericAnswer: 3.14, numericTolerance: 0.01 }],
    ["Q08", { maxScore: 10 }],
  ];
  for (const [questionId, rubric] of rubrics) {
    await owner.query(
      "INSERT INTO cadas.assessment_rubrics(package_version_id,question_id,rubric,created_by) VALUES($1,$2,$3::jsonb,$4)",
      [ids.versionId, questionId, JSON.stringify(rubric), ids.teacher],
    );
  }
  await owner.query(
    `INSERT INTO cadas.package_versions(id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status)
     VALUES($1,$2,'0.9.0','core_learning',$3::jsonb,'http://127.0.0.1:3000/ci-draft-material.html',repeat('b',64),'draft')`,
    [ids.draftVersionId, ids.packageId, JSON.stringify(manifest)],
  );
  await owner.query("INSERT INTO cadas.package_competencies(package_version_id,competency_id) VALUES($1,$2)", [ids.versionId, ids.competency]);
  await owner.query(
    `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
     VALUES($1,$2,$3,'CI HTTP Draft Assignment','available',$4)`,
    [ids.assignmentDraft, ids.classId, ids.draftVersionId, ids.teacher],
  );
  await owner.query(
    `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
     VALUES($1,$2,$3,'CI HTTP Assignment','available',$4)`,
    [ids.assignment, ids.classId, ids.versionId, ids.teacher],
  );
}
async function runBrowserRoleJourneys() {
  const modulePath = process.env.PLAYWRIGHT_MODULE;
  if (!modulePath) throw new Error("PLAYWRIGHT_MODULE is required for P4 browser backtest.");
  const { chromium } = await import(pathToFileURL(resolve(modulePath)).href);
  const vite = spawn("npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", "4173", "--strictPort"], { stdio: "ignore" });
  const browser = await chromium.launch({ headless: true });
  const origin = "http://127.0.0.1:4173";
  const errors: string[] = [];
  let simulateOffline = false;
  let bridgeSessionForTrace = "";
  try {
    let ready = false;
    for (let i = 0; i < 80; i++) {
      try { const response = await fetch(origin); if (response.ok) { ready = true; break; } } catch {}
      await delay(250);
    }
    assert(ready, "Vite UI server becomes ready for browser acceptance");
    async function newRolePage() {
      const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
      page.setDefaultTimeout(10000);
      page.on("pageerror", (error: Error) => errors.push(error.message));
      await page.route("**/ci-material.html", async (route: any) => {
        await route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: studentHtmlFixture });
      });
      await page.route("**/api/**", async (route: any) => {
        const request = route.request();
        const incoming = new URL(request.url());
        if (incoming.pathname === "/api/learning/checkpoint" && request.method() === "POST") {
          const checkpointBody = request.postDataJSON() as any;
          console.log("G05_IFRAME_CHECKPOINT_TRACE", JSON.stringify({
            sessionId: checkpointBody?.sessionId,
            isTargetSession: checkpointBody?.sessionId === bridgeSessionForTrace,
            drafts: checkpointBody?.drafts,
          }));
        }
        if (simulateOffline && incoming.pathname.startsWith("/api/learning/")) { await route.abort("failed"); return; }
        const requestHeaders = request.headers();
        const upstream = await fetch(`${baseUrl}${incoming.pathname}${incoming.search}`, {
          method: request.method(),
          headers: {
            ...(requestHeaders["content-type"] ? { "content-type": requestHeaders["content-type"] } : {}),
            ...(requestHeaders.cookie ? { cookie: requestHeaders.cookie } : {}),
            origin,
            "x-forwarded-for": "203.0.113.21",
          },
          ...(["GET", "HEAD"].includes(request.method()) ? {} : { body: request.postData() ?? "" }),
        });
        const headers: Record<string, string> = {};
        const contentType = upstream.headers.get("content-type");
        if (contentType) headers["content-type"] = contentType;
        const cacheControl = upstream.headers.get("cache-control");
        if (cacheControl) headers["cache-control"] = cacheControl;
        const setCookies = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
        if (setCookies.length) headers["set-cookie"] = setCookies.join(", ");
        await route.fulfill({ status: upstream.status, headers, body: Buffer.from(await upstream.arrayBuffer()) });
      });
      await page.goto(origin, { waitUntil: "domcontentloaded" });
      await page.getByRole("heading", { name: "Masuk ke CADAS" }).waitFor();
      return page;
    }
    const studentPage = await newRolePage();
    await studentPage.locator("#identifier").fill(`ci-${suffix}`);
    await studentPage.locator("#password").fill(password);
    await studentPage.getByRole("button", { name: "Masuk" }).click();
    await studentPage.locator(".dashboard-title").waitFor();
    assert((await studentPage.locator(".dashboard-title").innerText()).includes("CI."), "student dashboard is rendered from real session");
    await studentPage.getByRole("heading", { name: "Tugas belajar" }).waitFor();
    await studentPage.getByRole("button", { name: "Mulai / lanjutkan" }).click();
    await studentPage.locator("iframe.learning-frame").waitFor();
    const learningFrame = studentPage.frames().find((frame: any) => frame.url().includes("/ci-material.html"));
    assert(!!learningFrame, "learning resource iframe loaded from the canonical content URI");
    await studentPage.context().setOffline(true);
    simulateOffline = true;
    await learningFrame!.evaluate("window.parent.postMessage({ type: 'CADAS_CHECKPOINT', drafts: { Q01: { selectedOption: 'A' } } }, '*')");
    const storageKey = await studentPage.waitForFunction((prefix: string) => {
      const storage = (globalThis as any).localStorage;
      return Object.keys(storage).find((key: string) => key.startsWith(prefix)) ?? false;
    }, "cadas:learning-outbox:").then((handle: any) => handle.jsonValue());
    await studentPage.waitForFunction((key: string) => {
      const raw = (globalThis as any).localStorage.getItem(key);
      return !!raw && JSON.parse(raw).some((item: any) => item.path === "/api/learning/checkpoint");
    }, storageKey);
    assert(!!storageKey, "offline checkpoint is durably queued in the session-scoped browser outbox");
    await studentPage.context().setOffline(false);
    simulateOffline = false;
    await studentPage.waitForFunction((key: string) => !(globalThis as any).localStorage.getItem(key), storageKey);
    const sessionId = storageKey.slice("cadas:learning-outbox:".length);
    const reconciled = await studentPage.waitForFunction(async (id: string) => {
      const response = await fetch("/api/learning/session?sessionId=" + encodeURIComponent(id));
      const body = await response.json() as any;
      return response.ok && body.session?.resume_state?.drafts?.Q01?.selectedOption === "A"
        ? { status: response.status, draft: body.session.resume_state.drafts.Q01 }
        : false;
    }, sessionId, { timeout: 10_000 }).then((handle: any) => handle.jsonValue());
    assert(!!reconciled, "offline checkpoint is visible in authoritative session state after outbox delivery");
    await studentPage.getByRole("button", { name: /Kembali ke dashboard/ }).waitFor();
    await studentPage.getByRole("button", { name: /Kembali ke dashboard/ }).click();
    await studentPage.getByRole("heading", { name: "Learning Intelligence · 6 dimensi" }).waitFor();
    await studentPage.close();

    if (backtestMode === "browser") {
      await owner.query(
        "INSERT INTO cadas.competencies(id,code,subject_id,academic_level_id,name) VALUES($1,$2,$3,$4,'CI G05 Bridge Competency')",
        [ids.bridgeCompetencyId, registeredHtmlManifest.competencies[0], ids.subject, ids.level],
      );
      await owner.query(
        "INSERT INTO cadas.learning_packages(id,package_code,subject_id,academic_level_id,title) VALUES($1,$2,$3,$4,'CI G05 Bridge Package')",
        [ids.bridgePackageId, registeredPackageCode, ids.subject, ids.level],
      );
      await owner.query(
        `INSERT INTO cadas.package_versions
           (id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status,published_at)
         VALUES($1,$2,$3,$4,$5::jsonb,$6,$7,'published',now())`,
        [ids.bridgeVersionId, ids.bridgePackageId, registeredHtmlManifest.version, registeredHtmlManifest.packageType,
          JSON.stringify(registeredHtmlManifest), registeredContentUri, registeredHtmlSha256],
      );
      await owner.query(
        "INSERT INTO cadas.package_competencies(package_version_id,competency_id) VALUES($1,$2)",
        [ids.bridgeVersionId, ids.bridgeCompetencyId],
      );
      await owner.query(
        `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
         VALUES($1,$2,$3,'CI G05 Bridge Assignment','available',$4)`,
        [ids.bridgeAssignmentId, ids.classId, ids.bridgeVersionId, ids.teacher],
      );

      const bridgePage = await newRolePage();
      await bridgePage.locator("#identifier").fill(`ci-${suffix}`);
      await bridgePage.locator("#password").fill(password);
      await bridgePage.getByRole("button", { name: "Masuk" }).click();
      await bridgePage.locator(".dashboard-title").waitFor();
      const bridgeAssignmentRow = bridgePage.locator("article.data-row").filter({ hasText: "CI G05 Bridge Assignment" });
      await bridgeAssignmentRow.getByRole("button", { name: "Mulai / lanjutkan" }).click();
      await bridgePage.locator(".learning-player").waitFor().catch(() => undefined);
      const bridgeIframeLocator = bridgePage.locator("iframe.learning-frame");
      await bridgeIframeLocator.waitFor({ state: "attached", timeout: 15_000 });
      await bridgePage.waitForFunction(() => {
        const browserWindow = globalThis as any;
        const frame = browserWindow.document?.querySelector("iframe.learning-frame");
        return typeof frame?.src === "string"
          && new URL(frame.src).pathname.endsWith("/ci-registered-material.html");
      }, undefined, { timeout: 15_000 });
      let bridgeFrame = bridgePage.frames().find((frame: any) => frame.url().includes("/ci-registered-material.html"));
      assert(!!bridgeFrame, "G05 retained O1 loads inside the real App learning iframe");
      await bridgeFrame!.waitForLoadState("domcontentloaded");
      await bridgeFrame!.locator("#cadas-player-status").waitFor();
      const bridgeReadyStatus = await bridgeFrame!.locator("#cadas-player-status").innerText();
      assert(bridgeReadyStatus.includes("Materi terhubung"), "G05 iframe receives CADAS_INIT from App before accepting student input; status=" + bridgeReadyStatus);
      await bridgePage.evaluate(() => {
        const browserWindow = globalThis as any;
        const browserDocument = browserWindow.document;
        browserWindow.__g05CheckpointMessages = [];
        browserWindow.addEventListener("message", (event: any) => {
          if (event.data?.type === "CADAS_CHECKPOINT") {
            const frame = browserDocument.querySelector("iframe.learning-frame");
            browserWindow.__g05CheckpointMessages.push({ origin: event.origin, sourceMatches: event.source === frame?.contentWindow, drafts: event.data.drafts });
          }
        });
      });
      await bridgeFrame!.locator('textarea[name="guided"]').fill("Jawaban terbimbing tersimpan dari iframe.");
      await bridgePage.waitForFunction(() => ((globalThis as any).__g05CheckpointMessages?.length ?? 0) > 0, undefined, { timeout: 3000 }).catch(() => undefined);
      const checkpointMessageTrace = await bridgePage.evaluate(() => (globalThis as any).__g05CheckpointMessages ?? []);
      assert(checkpointMessageTrace.length > 0, "G05 textarea input emits CADAS_CHECKPOINT to the parent; trace=" + JSON.stringify(checkpointMessageTrace));
      const bridgeSessionRow = await owner.query(
        "SELECT id FROM cadas.learning_sessions WHERE assignment_id=$1 AND student_user_id=$2",
        [ids.bridgeAssignmentId, ids.student],
      );
      assert(bridgeSessionRow.rowCount === 1, "App creates the G05 bridge learning session");
      const bridgeSessionId = bridgeSessionRow.rows[0].id as string;
      bridgeSessionForTrace = bridgeSessionId;
      await bridgePage.waitForFunction(async (id: string) => {
        const response = await fetch("/api/learning/session?sessionId=" + encodeURIComponent(id));
        const body = await response.json() as any;
        return response.ok && body.session?.resume_state?.drafts?.QREG1?.text === "Jawaban terbimbing tersimpan dari iframe.";
      }, bridgeSessionId, { timeout: 10_000 });
      let pendingOutbox: string | null = "pending";
      for (let attempt = 0; attempt < 50; attempt++) {
        pendingOutbox = await bridgePage.evaluate((id: string) => localStorage.getItem("cadas:learning-outbox:" + id), bridgeSessionId);
        if (pendingOutbox === null) break;
        await delay(100);
      }
      assert(pendingOutbox === null, "G05 checkpoint outbox is fully drained before parent reload: " + String(pendingOutbox));
      await bridgePage.reload({ waitUntil: "domcontentloaded" });
      await bridgePage.locator(".dashboard-title").waitFor();
      const stateAfterDashboardReload = await bridgePage.evaluate(async (id: string) => {
        const response = await fetch("/api/learning/session?sessionId=" + encodeURIComponent(id));
        const body = await response.json() as any;
        return { status: response.status, drafts: body.session?.resume_state?.drafts ?? null };
      }, bridgeSessionId);
      const dbStateAfterDashboardReload = await owner.query(
        "SELECT client_resume_state FROM cadas.learning_sessions WHERE id=$1",
        [bridgeSessionId],
      );
      assert(stateAfterDashboardReload.drafts?.QREG1?.text === "Jawaban terbimbing tersimpan dari iframe.",
        "G05 checkpoint remains authoritative after returning to dashboard/reloading parent: api=" + JSON.stringify(stateAfterDashboardReload) + "; db=" + JSON.stringify(dbStateAfterDashboardReload.rows[0]?.client_resume_state));
      const resumedRow = bridgePage.locator("article.data-row").filter({ hasText: "CI G05 Bridge Assignment" });
      await resumedRow.getByRole("button", { name: "Mulai / lanjutkan" }).click();
      await bridgePage.locator(".player-shell").waitFor();
      const resumedIframeLocator = bridgePage.locator("iframe.learning-frame");
      await resumedIframeLocator.waitFor({ state: "attached", timeout: 15_000 });
      await bridgePage.waitForFunction(() => {
        const browserWindow = globalThis as any;
        const frame = browserWindow.document?.querySelector("iframe.learning-frame");
        return typeof frame?.src === "string"
          && new URL(frame.src).pathname.endsWith("/ci-registered-material.html");
      }, undefined, { timeout: 15_000 });
      bridgeFrame = bridgePage.frames().find((frame: any) => frame.url().includes("/ci-registered-material.html"));
      assert(!!bridgeFrame, "G05 O1 reload resumes in the real App learning iframe");
      await bridgeFrame!.waitForLoadState("domcontentloaded");
      let restoredGuided = "";
      for (let attempt = 0; attempt < 50; attempt++) {
        restoredGuided = await bridgeFrame!.locator('textarea[name="guided"]').inputValue();
        if (restoredGuided === "Jawaban terbimbing tersimpan dari iframe.") break;
        await delay(100);
      }
      if (restoredGuided !== "Jawaban terbimbing tersimpan dari iframe.") {
        const iframeSnapshot = await bridgeFrame!.evaluate(() => ({
          guided: (globalThis as any).document?.querySelector('textarea[name="guided"]')?.value ?? null,
          status: (globalThis as any).document?.getElementById("cadas-player-status")?.textContent ?? null,
          origin: (globalThis as any).location?.origin ?? null,
        }));
        const apiSnapshot = await bridgePage.evaluate(async (id: string) => {
          const response = await fetch("/api/learning/session?sessionId=" + encodeURIComponent(id));
          const body = await response.json() as any;
          return { status: response.status, drafts: body.session?.resume_state?.drafts ?? null };
        }, bridgeSessionId);
        assert(false, "G05 iframe draft restore timed out; iframe=" + JSON.stringify(iframeSnapshot) + "; api=" + JSON.stringify(apiSnapshot));
      }
      assert(restoredGuided === "Jawaban terbimbing tersimpan dari iframe.", "G05 O1 restores the authoritative QREG1 draft after reload");
      await bridgeFrame!.locator('textarea[name="independent"]').fill("Jawaban mandiri untuk review guru.");
      await bridgeFrame!.locator('textarea[name="transfer"]').fill("Jawaban transfer untuk review guru.");
      await bridgeFrame!.getByRole("button", { name: "Kirim jawaban untuk review guru" }).click();
      let bridgeSubmissions = 0;
      for (let attempt = 0; attempt < 50; attempt++) {
        const count = await owner.query(
          "SELECT count(*)::int AS count FROM cadas.answer_submissions WHERE session_id=$1 AND question_id IN ('QREG1','QREG2','QREG3')",
          [bridgeSessionId],
        );
        bridgeSubmissions = count.rows[0].count as number;
        if (bridgeSubmissions === 3) break;
        await delay(100);
      }
      assert(bridgeSubmissions === 3, "G05 iframe finish control submits QREG1, QREG2 and QREG3 through App APIs");
      const bridgeDraftState = await owner.query(
        "SELECT client_resume_state->'drafts' AS drafts FROM cadas.learning_sessions WHERE id=$1",
        [bridgeSessionId],
      );
      assert(bridgeDraftState.rows[0]?.drafts?.QREG1?.text === "Jawaban terbimbing tersimpan dari iframe."
        && bridgeDraftState.rows[0]?.drafts?.QREG2?.text === "Jawaban mandiri untuk review guru."
        && bridgeDraftState.rows[0]?.drafts?.QREG3?.text === "Jawaban transfer untuk review guru.",
        "G05 iframe final checkpoint persists all three task drafts under their canonical question IDs");
      const bridgeSessionState = await owner.query(
        "SELECT status FROM cadas.learning_sessions WHERE id=$1",
        [bridgeSessionId],
      );
      assert(bridgeSessionState.rows[0]?.status === "in_progress",
        "long-text G05 responses remain in teacher-review lifecycle and are not falsely marked complete");
      await bridgePage.close();

      await owner.query(
        `INSERT INTO cadas.package_versions
           (id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status,trial_safety_status,trial_available_at)
         VALUES($1,$2,'1.0.0-trial',$3,$4::jsonb,$5,$6,'trial_available','safe',now())`,
        [ids.trialVersionId, ids.bridgePackageId, registeredHtmlManifest.packageType,
          JSON.stringify(registeredHtmlManifest), registeredContentUri, registeredHtmlSha256],
      );
      extraFixturePackageVersionIds.push(ids.trialVersionId);
      await owner.query(
        `INSERT INTO cadas.package_trial_reviewers(user_id,trial_role,enabled,assigned_by)
         VALUES($1,'trial_teacher',true,$3),($2,'trial_student',true,$3)
         ON CONFLICT(user_id) DO UPDATE SET trial_role=EXCLUDED.trial_role,enabled=true,assigned_by=EXCLUDED.assigned_by`,
        [ids.teacher, ids.student, ids.admin],
      );
    }

    const adultChecks = [
      { user: users.find(x => x.key === "admin")!, heading: "Akun staf", label: "super_admin" },
      { user: users.find(x => x.key === "academic")!, heading: "Ringkasan akademik", label: "academic" },
      { user: users.find(x => x.key === "teacher")!, heading: "Jawaban menunggu review", label: "teacher" },
      { user: users.find(x => x.key === "guardian")!, heading: "Anak yang terhubung", label: "guardian" },
    ];
    for (const item of adultChecks) {
      const page = await newRolePage();
      await page.getByRole("tab", { name: "Guru / Admin / Orang Tua" }).click();
      await page.locator("#identifier").fill(item.user.email);
      await page.locator("#password").fill(password);
      await page.getByRole("button", { name: "Masuk" }).click();
      await page.locator(".dashboard-title").waitFor();
      assert((await page.locator(".dashboard-title").innerText()).includes("CI."), `${item.label} dashboard is rendered from real session`);
      await page.getByRole("heading", { name: item.heading, exact: true }).first().waitFor();
      if (item.label === "teacher" && backtestMode === "browser") {
        await page.getByRole("heading", { name: "Dashboard Latihan Soal Trial", exact: true }).waitFor();
        await page.locator("article.trial-candidate").filter({ hasText: "CI G05 Bridge Package" }).waitFor();
        const trialCandidate = page.locator("article.trial-candidate").filter({ hasText: "CI G05 Bridge Package" });
        await trialCandidate.getByRole("button", { name: "Buka & uji HTML" }).click();
        await page.locator(".trial-player").waitFor();
        const trialIframeLocator = page.locator("iframe.learning-frame");
        await trialIframeLocator.waitFor({ state: "attached" });
        await page.waitForFunction(() => {
          const browserWindow = globalThis as any;
          const frame = browserWindow.document?.querySelector("iframe.learning-frame");
          return typeof frame?.src === "string"
            && new URL(frame.src).pathname.endsWith("/ci-registered-material.html");
        }, undefined, { timeout: 10_000 });
        const trialFrame = page.frames().find((frame: any) => frame.url().includes("/ci-registered-material.html"));
        assert(!!trialFrame, "teacher trial dashboard opens the bridge-enabled G05 HTML");
        await trialFrame!.waitForLoadState("domcontentloaded");
        await page.evaluate(() => {
          const browserWindow = globalThis as any;
          const browserDocument = browserWindow.document;
          browserWindow.__trialMessageTrace = [];
          browserWindow.__trialActivityResponses = [];
          const originalFetch = browserWindow.fetch.bind(browserWindow);
          browserWindow.fetch = async (...args: any[]) => {
            const response = await originalFetch(...args);
            const requestUrl = typeof args[0] === "string" ? args[0] : args[0]?.url;
            if (String(requestUrl ?? "").includes("/api/packages/trial")) {
              const body = await response.clone().text();
              browserWindow.__trialActivityResponses.push({ status: response.status, body, request: args[1]?.body ?? null });
            }
            return response;
          };
          browserWindow.addEventListener("message", (event: any) => {
            if (event.data?.type === "CADAS_EVENT" || event.data?.type === "CADAS_SUBMISSION") {
              const frame = browserDocument.querySelector("iframe.learning-frame");
              browserWindow.__trialMessageTrace.push({ type: event.data.type, eventType: event.data.eventType, origin: event.origin, sourceMatches: event.source === frame?.contentWindow });
            }
          });
        });
        await trialFrame!.locator('textarea[name="guided"]').click();
        await page.waitForFunction(() => ((globalThis as any).__trialMessageTrace ?? []).some((item: any) => item.type === "CADAS_EVENT" && item.eventType === "question.viewed"), undefined, { timeout: 3000 })
          .catch(() => undefined);
        await trialFrame!.locator('textarea[name="guided"]').fill("Uji trial guru: jawaban terbimbing.");
        await trialFrame!.getByRole("button", { name: "Kirim jawaban untuk review guru" }).click();
        await page.waitForFunction(() => ((globalThis as any).__trialMessageTrace ?? []).some((item: any) => item.type === "CADAS_SUBMISSION"), undefined, { timeout: 3000 }).catch(() => undefined);
        const trialMessageTrace = await page.evaluate(() => (globalThis as any).__trialMessageTrace ?? []);
        assert(trialMessageTrace.some((item: any) => item.type === "CADAS_SUBMISSION"), "teacher trial iframe emits a submission message to parent; trace=" + JSON.stringify(trialMessageTrace));
        assert(trialMessageTrace.every((item: any) => item.sourceMatches && item.origin === "http://127.0.0.1:3000"), "teacher trial messages retain exact frame source and trusted origin; trace=" + JSON.stringify(trialMessageTrace));
        await page.waitForFunction(() => ((globalThis as any).__trialActivityResponses ?? []).length > 0, undefined, { timeout: 3000 }).catch(() => undefined);
        const trialActivityResponses = await page.evaluate(() => (globalThis as any).__trialActivityResponses ?? []);
        const activityResponses = trialActivityResponses.filter((item: any) => {
          try { return JSON.parse(String(item.request ?? "{}")).action === "activity"; }
          catch { return false; }
        });
        assert(activityResponses.some((item: any) => item.status === 200),
          "teacher trial activity API accepts parent-routed iframe activity; responses=" + JSON.stringify(trialActivityResponses));
        const teacherTrialActivity = await owner.query(
          "SELECT question_viewed_count,answer_submission_count,artifact_sha256 FROM cadas.package_trial_access WHERE package_version_id=$1 AND reviewer_user_id=$2",
          [ids.trialVersionId, ids.teacher],
        );
        assert(Number(teacherTrialActivity.rows[0]?.question_viewed_count) >= 1
          && Number(teacherTrialActivity.rows[0]?.answer_submission_count) >= 1,
          "teacher trial bridge records question viewed and answer submitted activity; responses=" + JSON.stringify(activityResponses)
            + "; db=" + JSON.stringify(teacherTrialActivity.rows[0] ?? null));
        await page.getByRole("button", { name: "Tutup", exact: true }).click();
      }
      if (item.label === "guardian") {
        await page.getByText("CI Student", { exact: true }).waitFor();
      }
      await page.close();
    }

    if (backtestMode === "browser") {
      const trialStudentPage = await newRolePage();
      await trialStudentPage.locator("#identifier").fill(`ci-${suffix}`);
      await trialStudentPage.locator("#password").fill(password);
      await trialStudentPage.getByRole("button", { name: "Masuk" }).click();
      await trialStudentPage.locator(".dashboard-title").waitFor();
      await trialStudentPage.getByRole("heading", { name: "Dashboard Latihan Soal Trial" }).waitFor();
      const trialCandidate = trialStudentPage.locator("article.trial-candidate").filter({ hasText: "CI G05 Bridge Package" });
      await trialCandidate.getByRole("button", { name: "Buka & uji HTML" }).click();
      await trialStudentPage.locator('iframe.learning-frame[src*="/ci-registered-material.html"]').waitFor();
      const trialStudentFrame = trialStudentPage.frames().find((frame: any) => frame.url().includes("/ci-registered-material.html"));
      assert(!!trialStudentFrame, "student trial dashboard opens the bridge-enabled G05 HTML");
      await trialStudentFrame!.waitForLoadState("domcontentloaded");
      await trialStudentFrame!.locator("#cadas-player-status").waitFor();
      await trialStudentFrame!.getByText("Materi terhubung. Progres tersimpan otomatis.", { exact: true }).waitFor({ timeout: 5000 });
      await trialStudentPage.evaluate(() => {
        const browserWindow = globalThis as any;
        const browserDocument = browserWindow.document;
        browserWindow.__trialStudentMessageTrace = [];
        browserWindow.__trialStudentActivityResponses = [];
        const originalFetch = browserWindow.fetch.bind(browserWindow);
        browserWindow.fetch = async (...args: any[]) => {
          const response = await originalFetch(...args);
          if (String(args[0] ?? "").includes("/api/packages/trial")) {
            browserWindow.__trialStudentActivityResponses.push({
              status: response.status,
              body: await response.clone().text(),
              request: args[1]?.body ?? null,
            });
          }
          return response;
        };
        browserWindow.addEventListener("message", (event: any) => {
          if (event.data?.type === "CADAS_EVENT" || event.data?.type === "CADAS_SUBMISSION") {
            const frame = browserDocument.querySelector("iframe.learning-frame");
            browserWindow.__trialStudentMessageTrace.push({
              type: event.data.type,
              eventType: event.data.eventType,
              origin: event.origin,
              sourceMatches: event.source === frame?.contentWindow,
            });
          }
        });
      });
      await trialStudentFrame!.locator('textarea[name="guided"]').focus();
      await trialStudentFrame!.locator('textarea[name="guided"]').fill("Uji trial siswa: jawaban terbimbing.");
      await trialStudentFrame!.getByRole("button", { name: "Kirim jawaban untuk review guru" }).click();
      await trialStudentPage.waitForFunction(() => ((globalThis as any).__trialStudentMessageTrace ?? []).some((item: any) => item.type === "CADAS_SUBMISSION"), undefined, { timeout: 3000 }).catch(() => undefined);
      await trialStudentPage.waitForFunction(() => ((globalThis as any).__trialStudentActivityResponses ?? []).some((item: any) => JSON.parse(String(item.request ?? "{}")).action === "activity"), undefined, { timeout: 3000 }).catch(() => undefined);
      const studentTrace = await trialStudentPage.evaluate(() => ({
        messages: (globalThis as any).__trialStudentMessageTrace ?? [],
        responses: (globalThis as any).__trialStudentActivityResponses ?? [],
      }));
      await trialStudentPage.getByText("Percobaan menjawab tercatat.", { exact: true }).waitFor({ timeout: 5000 }).catch(() => undefined);
      const studentNoticeVisible = await trialStudentPage.getByText("Percobaan menjawab tercatat.", { exact: true }).isVisible().catch(() => false);
      assert(studentNoticeVisible, "student trial parent receives submission and records activity; trace=" + JSON.stringify(studentTrace));
      const studentTrialActivity = await owner.query(
        "SELECT question_viewed_count,answer_submission_count FROM cadas.package_trial_access WHERE package_version_id=$1 AND reviewer_user_id=$2",
        [ids.trialVersionId, ids.student],
      );
      assert(Number(studentTrialActivity.rows[0]?.question_viewed_count) >= 1
        && Number(studentTrialActivity.rows[0]?.answer_submission_count) >= 1,
        "student trial bridge records question viewed and answer submitted activity");
      await trialStudentPage.close();
    }
    assert(errors.length === 0, `browser has no uncaught page errors: ${errors.join("; ")}`);
    console.log("P4 BROWSER ROLE JOURNEY PASS: student starts/resumes a learning activity; super admin, academic, teacher and guardian authenticate and render their role-specific dashboards against live API handlers and PostgreSQL.");
  } finally {
    await browser.close();
    vite.kill("SIGTERM");
  }
}

async function cleanup() {
  const client = await owner.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "DELETE FROM cadas.teacher_reviews WHERE submission_id IN (SELECT id FROM cadas.answer_submissions WHERE session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1))",
      [ids.student],
    );
    await client.query(
      "DELETE FROM cadas.assessment_results WHERE submission_id IN (SELECT id FROM cadas.answer_submissions WHERE session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1))",
      [ids.student],
    );
    await client.query("DELETE FROM cadas.answer_submissions WHERE session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1)", [ids.student]);
    await client.query("DELETE FROM cadas.learning_events WHERE student_user_id=$1 OR session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1)", [ids.student]);
    await client.query("DELETE FROM cadas.mastery_decisions WHERE student_user_id=$1", [ids.student]);
    await client.query("DELETE FROM cadas.student_progress WHERE student_user_id=$1", [ids.student]);
    await client.query("DELETE FROM cadas.audit_logs WHERE actor_user_id=ANY($1::uuid[])", [[ids.admin,ids.teacher,ids.student,ids.guardian,ids.academic]]);
    // Remove session-linked telemetry immediately before its parent rows. Keep this
    // final FK cleanup adjacent to the session delete so any events emitted by
    // preceding cleanup triggers cannot leave an orphaned reference.
    // Browser and API journeys may create sessions through different request paths.
    // Scope cleanup by fixture student and fixture assignments so unexpected student
    // linkage cannot leave telemetry referencing a fixture session.
    await client.query(
      "DELETE FROM cadas.learning_events WHERE session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1 OR assignment_id=ANY($2::uuid[]))",
      [ids.student, [ids.assignment, ids.assignmentConcurrent, ids.assignmentDraft, ids.registeredAssignment, ids.bridgeAssignmentId, ...extraFixtureAssignmentIds]],
    );
    const remainingFixtureEvents = await client.query(
      "SELECT count(*)::int AS count FROM cadas.learning_events WHERE session_id IN (SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1 OR assignment_id=ANY($2::uuid[]))",
      [ids.student, [ids.assignment, ids.assignmentConcurrent, ids.assignmentDraft, ids.registeredAssignment, ids.bridgeAssignmentId, ...extraFixtureAssignmentIds]],
    );
    if (remainingFixtureEvents.rows[0]?.count !== 0) {
      throw new Error("CI fixture cleanup left learning_events referencing fixture sessions.");
    }
    await client.query(
      "DELETE FROM cadas.learning_sessions WHERE student_user_id=$1 OR assignment_id=ANY($2::uuid[])",
      [ids.student, [ids.assignment, ids.assignmentConcurrent, ids.assignmentDraft, ids.registeredAssignment, ids.bridgeAssignmentId, ...extraFixtureAssignmentIds]],
    );
    await client.query("DELETE FROM cadas.assignments WHERE id=ANY($1::uuid[])", [[ids.assignment,ids.assignmentConcurrent,ids.assignmentDraft,ids.registeredAssignment,ids.bridgeAssignmentId,...extraFixtureAssignmentIds]]);
    await client.query("DELETE FROM cadas.class_members WHERE class_id=$1", [ids.classId]);
    await client.query("DELETE FROM cadas.class_teachers WHERE class_id=$1", [ids.classId]);
    await client.query("DELETE FROM cadas.guardian_students WHERE guardian_user_id=$1 OR student_user_id=$2", [ids.guardian, ids.student]);
    await client.query("DELETE FROM cadas.classes WHERE id=$1", [ids.classId]);
    await client.query("DELETE FROM cadas.package_trial_decisions WHERE package_version_id=$1", [ids.trialVersionId]);
    await client.query("DELETE FROM cadas.package_trial_access WHERE package_version_id=$1", [ids.trialVersionId]);
    await client.query("DELETE FROM cadas.package_trial_reviewers WHERE user_id=ANY($1::uuid[])", [[ids.teacher, ids.student]]);
    await client.query("DELETE FROM cadas.assessment_rubrics WHERE package_version_id=$1", [ids.versionId]);
    await client.query("DELETE FROM cadas.package_competencies WHERE package_version_id=ANY($1::uuid[])", [[ids.versionId,ids.registeredVersionId,ids.bridgeVersionId,...extraFixturePackageVersionIds].filter(Boolean)]);
    await client.query("DELETE FROM cadas.package_versions WHERE id=ANY($1::uuid[])", [[ids.versionId,ids.draftVersionId,ids.registeredVersionId,ids.bridgeVersionId,...extraFixturePackageVersionIds].filter(Boolean)]);
    await client.query("DELETE FROM cadas.learning_packages WHERE id=ANY($1::uuid[])", [[ids.packageId,ids.registeredPackageId,ids.bridgePackageId,...extraFixturePackageIds].filter(Boolean)]);
    // The fixture competency is unique to this run. Remove every mastery decision
    // that references it, not only rows keyed by the expected student, so a
    // stale/trigger-created decision cannot leave the competency FK behind.
    await client.query("DELETE FROM cadas.mastery_decisions WHERE competency_id=ANY($1::uuid[]) OR student_user_id=$2", [[ids.competency, ids.registeredCompetencyId, ids.bridgeCompetencyId], ids.student]);
    const remainingMasteryReferences = await client.query("SELECT count(*)::int AS count FROM cadas.mastery_decisions WHERE competency_id=ANY($1::uuid[])", [[ids.competency, ids.registeredCompetencyId, ids.bridgeCompetencyId]]);
    if (remainingMasteryReferences.rows[0]?.count !== 0) {
      throw new Error("CI fixture cleanup left mastery_decisions referencing its unique competency.");
    }
    await client.query("DELETE FROM cadas.competencies WHERE id=ANY($1::uuid[])", [[ids.competency, ids.registeredCompetencyId, ids.bridgeCompetencyId]]);
    await client.query("DELETE FROM cadas.subjects WHERE id=$1", [ids.subject]);
    await client.query("DELETE FROM cadas.programs WHERE id=$1", [ids.program]);
    if (createdAcademicLevel) await client.query("DELETE FROM cadas.academic_levels WHERE id=$1", [ids.level]);
    await client.query("DELETE FROM cadas.student_profiles WHERE user_id=$1", [ids.student]);
    await client.query("DELETE FROM cadas.teacher_profiles WHERE user_id=$1", [ids.teacher]);
    await client.query("DELETE FROM cadas.guardian_profiles WHERE user_id=$1", [ids.guardian]);
    await client.query("DELETE FROM cadas.academic_profiles WHERE user_id=$1", [ids.academic]);
    await client.query("DELETE FROM cadas.app_users WHERE id=ANY($1::uuid[])", [[ids.admin,ids.teacher,ids.student,ids.guardian,ids.academic]]);
    for (const id of authIds) await client.query('DELETE FROM auth."user" WHERE id=$1', [id]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

const backtestMode = process.env.CI_BACKTEST_MODE ?? "all";
if (!["all", "api", "browser"].includes(backtestMode)) throw new Error("CI_BACKTEST_MODE must be all, api or browser.");

try {
  await createAuthUsers();
  await seedLearningFixture();
  server = createServer(async (incoming, outgoing) => {
    const req = incoming as unknown as VercelRequest;
    const res = outgoing as unknown as VercelResponse;
    Object.assign(res, {
      status(code: number) { outgoing.statusCode = code; return res; },
      json(value: unknown) {
        if (!outgoing.headersSent) outgoing.setHeader("content-type", "application/json; charset=utf-8");
        outgoing.end(JSON.stringify(value));
        return res;
      },
    });
    try {
      const requestedPath = incoming.url?.split("?")[0] ?? "";
      const additionalSessionMatch = /^\/ci-registered-material-(M01-C1-O[23])\.html$/.exec(requestedPath);
      if (incoming.method === "GET" && (
        requestedPath === "/ci-registered-material.html" ||
        requestedPath === "/ci-registered-material-tampered.html" ||
        !!additionalSessionMatch
      )) {
        outgoing.statusCode = 200;
        outgoing.setHeader("content-type", "text/html; charset=utf-8");
        outgoing.setHeader("cache-control", "no-store");
        const additionalBytes = additionalSessionMatch ? g05SessionBytes.get(additionalSessionMatch[1]) : undefined;
        outgoing.end(requestedPath === "/ci-registered-material-tampered.html"
          ? tamperedG05Fixture
          : additionalBytes ?? registeredHtmlFixture);
        return;
      }
      await dispatchApiRequest(req, res);
    }
    catch (error) {
      if (!outgoing.headersSent) { outgoing.statusCode = 500; outgoing.setHeader("content-type", "application/json"); }
      if (!outgoing.writableEnded) outgoing.end(JSON.stringify({ error: "ci_dispatch_error", detail: error instanceof Error ? error.message : "unknown" }));
    }
  });
  await new Promise<void>((resolve, reject) => {
    server!.once("error", reject);
    server!.listen(3000, "127.0.0.1", resolve);
  });
  if (backtestMode === "all" || backtestMode === "browser") {
    await runBrowserRoleJourneys();
    const browserSession = await owner.query(
      "SELECT id,status FROM cadas.learning_sessions WHERE assignment_id=$1 AND student_user_id=$2",
      [ids.assignment, ids.student],
    );
    assert(browserSession.rowCount === 1 && browserSession.rows[0].status === "in_progress",
      "browser-created learning session is durably reconciled in PostgreSQL");
    console.log("P4 BROWSER/DB RECONCILIATION PASS: all five role dashboards and student learning-session creation verified.");
  }

  if (backtestMode === "all" || backtestMode === "api") {
    for (const user of users) await login(user.key, user);
    const me = await api("/api/me", cookies.student);
  assert(me.status === 200 && me.data.user?.role === "student", "student session and /api/me");
  const adminStaff = await api("/api/staff", cookies.admin);
  assert(adminStaff.status === 200 && adminStaff.data.accounts?.some((x: any) => x.id === ids.teacher), "admin staff directory");
  const academicOverview = await api("/api/academic/overview", cookies.academic);
  assert(academicOverview.status === 200 && Number(academicOverview.data.overview?.active_students) >= 1, "academic overview");
  const guardianChildren = await api("/api/guardians/students", cookies.guardian);
  assert(guardianChildren.status === 200 && guardianChildren.data.children?.some((x: any) => x.id === ids.student), "guardian linked-student scope");
  const teacherClasses = await api("/api/classes", cookies.teacher);
  assert(teacherClasses.status === 200 && teacherClasses.data.classes?.some((x: any) => x.id === ids.classId), "teacher class scope");
  const studentPackages = await api("/api/packages", cookies.student);
  assert(studentPackages.status === 200 && studentPackages.data.packages?.length === 1 &&
    studentPackages.data.packages.every((x: any) => x.publication_status === "published"),
    "student package listing excludes assigned draft/unpublished package versions");

  const studentAssignments = await api("/api/assignments", cookies.student);
  assert(studentAssignments.status === 200 &&
    studentAssignments.data.assignments?.every((x: any) => x.package_version_id !== ids.draftVersionId),
    "student assignment listing excludes unpublished package versions");

  // Same-artifact integration: controlled content origin -> real package registration
  // handler -> registered version -> assignment -> student launch/checkpoint/submission
  // -> teacher review. All records and identities are disposable CI fixtures.
  await owner.query(
    "INSERT INTO cadas.competencies(id,code,subject_id,academic_level_id,name) VALUES($1,$2,$3,$4,'CI Registered Artifact Competency')",
    [ids.registeredCompetencyId, registeredHtmlManifest.competencies[0], ids.subject, ids.level],
  );
  const tamperedRegistration = await api("/api/packages", cookies.admin, {
    packageCode: registeredPackageCode,
    subjectId: ids.subject,
    academicLevelId: ids.level,
    title: "CI Registered Immutable HTML",
    version: registeredHtmlManifest.version,
    packageType: registeredHtmlManifest.packageType,
    contentUri: tamperedContentUri,
    contentSha256: registeredHtmlSha256,
    competencyIds: [ids.registeredCompetencyId],
  });
  assert(tamperedRegistration.status === 422 && tamperedRegistration.data.error === "uploaded_html_hash_mismatch",
    "real registration endpoint rejects one-byte-tampered retained HTML before creating package rows");
  const rejectedPackage = await owner.query("SELECT count(*)::int AS count FROM cadas.learning_packages WHERE package_code=$1", [registeredPackageCode]);
  assert(rejectedPackage.rows[0]?.count === 0, "tampered HTML registration creates no package record");
  const registration = await api("/api/packages", cookies.admin, {
    packageCode: registeredPackageCode,
    subjectId: ids.subject,
    academicLevelId: ids.level,
    title: "CI Registered Immutable HTML",
    version: registeredHtmlManifest.version,
    packageType: registeredHtmlManifest.packageType,
    contentUri: registeredContentUri,
    contentSha256: registeredHtmlSha256,
    competencyIds: [ids.registeredCompetencyId],
  });
  assert(registration.status === 201, `real package registration handler accepts exact retained G05-M01 O1 bytes: ${registration.status} ${JSON.stringify(registration.data)}`);
  const fetchedG05 = await fetch(registeredContentUri);
  const fetchedG05Bytes = Buffer.from(await fetchedG05.arrayBuffer());
  assert(fetchedG05.ok && createHash("sha256").update(fetchedG05Bytes).digest("hex") === registeredHtmlSha256,
    "registered G05-M01 O1 content origin returns byte-identical HTML with the provenance SHA-256");
  assert(createHash("sha256").update(tamperedG05Fixture).digest("hex") !== registeredHtmlSha256,
    "controlled tampered content endpoint serves bytes with a different SHA-256");
  ids.registeredPackageId = registration.data.package.id;
  ids.registeredVersionId = registration.data.version.id;
  assert(!!ids.registeredPackageId && !!ids.registeredVersionId, "registration returns persistent package and version identities");
  const submittedForReview = await api("/api/packages/review", cookies.admin, {
    packageVersionId: ids.registeredVersionId,
    action: "submit_for_review",
  });
  assert(submittedForReview.status === 200, `registered package enters review: ${submittedForReview.status} ${JSON.stringify(submittedForReview.data)}`);
  for (let attempt = 0; attempt < 30; attempt++) {
    const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
    if (state.rows[0]?.publication_status === "review") break;
    await delay(50);
  }
  const registeredReviewState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
  assert(registeredReviewState.rows[0]?.publication_status === "review", "registered package review transition is durable before approval");
  const approved = await api("/api/packages/review", cookies.admin, {
    packageVersionId: ids.registeredVersionId,
    action: "approve",
  });
  assert(approved.status === 200, `super-admin approves the disposable registered package: ${approved.status} ${JSON.stringify(approved.data)}`);
  for (let attempt = 0; attempt < 30; attempt++) {
    const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
    if (state.rows[0]?.publication_status === "approved") break;
    await delay(50);
  }
  const registeredApprovedState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
  assert(registeredApprovedState.rows[0]?.publication_status === "approved", "registered package approval transition is durable before publication");
  const published = await api("/api/packages/publish", cookies.admin, {
    packageVersionId: ids.registeredVersionId,
  });
  assert(published.status === 200, `approved registered package is published through the real API: ${published.status} ${JSON.stringify(published.data)}`);
  for (let attempt = 0; attempt < 30; attempt++) {
    const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
    if (state.rows[0]?.publication_status === "published") break;
    await delay(50);
  }
  const registeredPublishedState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [ids.registeredVersionId]);
  assert(registeredPublishedState.rows[0]?.publication_status === "published", "registered package publication transition is durable before assignment");
  const registeredVersion = await owner.query(
    "SELECT content_uri,content_sha256,manifest FROM cadas.package_versions WHERE id=$1",
    [ids.registeredVersionId],
  );
  assert(registeredVersion.rowCount === 1
    && registeredVersion.rows[0].content_uri === registeredContentUri
    && registeredVersion.rows[0].content_sha256 === registeredHtmlSha256
    && registeredVersion.rows[0].manifest.packageCode === registeredPackageCode,
    "database registration stores the exact controlled content URI, SHA-256 and canonical manifest");
  await owner.query(
    `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
     VALUES($1,$2,$3,'CI Registered Artifact Assignment','available',$4)`,
    [ids.registeredAssignment, ids.classId, ids.registeredVersionId, ids.teacher],
  );
  const registeredSession = await api("/api/learning/sessions", cookies.student, { assignmentId: ids.registeredAssignment });
  assert((registeredSession.status === 200 || registeredSession.status === 201) && !!registeredSession.data.session?.id,
    `student starts a session from the registered and published version: ${registeredSession.status} ${JSON.stringify(registeredSession.data)}`);
  const registeredSessionId = registeredSession.data.session.id as string;
  const registeredLaunch = await api(`/api/learning/session?sessionId=${registeredSessionId}`, cookies.student);
  assert(registeredLaunch.status === 200
    && registeredLaunch.data.session?.content_uri === registeredContentUri
    && registeredLaunch.data.session?.content_sha256 === registeredHtmlSha256,
    "student launch preserves exact registered HTML URI and SHA-256");
  const registeredCheckpoint = await api("/api/learning/checkpoint", cookies.student, {
    sessionId: registeredSessionId,
    drafts: { QREG1: { text: "Saya memecah masalah menjadi beberapa langkah." } },
  });
  assert(registeredCheckpoint.status === 200 && registeredCheckpoint.data.saved === true,
    "registered artifact checkpoint is saved");
  const registeredResume = await api(`/api/learning/session?sessionId=${registeredSessionId}`, cookies.student);
  assert(registeredResume.status === 200
    && registeredResume.data.session?.resume_state?.drafts?.QREG1?.text === "Saya memecah masalah menjadi beberapa langkah.",
    "registered artifact resumes the exact student draft");
  assert(registeredLaunch.data.session?.content_sha256 === registeredHtmlSha256
    && registeredVersion.rows[0].content_sha256 === registeredHtmlSha256,
    "resumed session remains bound to the same immutable package-version hash recorded at launch");
  const registeredSubmission = await api("/api/learning/submissions", cookies.student, {
    sessionId: registeredSessionId,
    questionId: "QREG1",
    idempotencyKey: randomUUID(),
    response: { text: "Saya memecah masalah menjadi beberapa langkah." },
  });
  assert(registeredSubmission.status === 201 && registeredSubmission.data.assessment?.outcome === "needs_review",
    "submission from the registered artifact is routed to teacher review");
  const registeredReview = await api("/api/teacher/reviews", cookies.teacher, {
    submissionId: registeredSubmission.data.submission.id,
    decision: "confirmed",
    notes: "CI same-artifact lifecycle review",
  });
  assert(registeredReview.status === 201, "teacher reviews submission created from the registered HTML artifact");
  const studentRegisteredSession = await owner.query(
    "SELECT pv.content_sha256 FROM cadas.learning_sessions ls JOIN cadas.package_versions pv ON pv.id=ls.package_version_id WHERE ls.id=$1",
    [registeredSessionId],
  );
  assert(studentRegisteredSession.rows[0]?.content_sha256 === registeredHtmlSha256,
    "same artifact hash remains authoritative after teacher review");

  for (const sessionEntry of g05Provenance.sessions as Array<{sessionId:string;file:string;contentSha256:string}>) {
    if (sessionEntry.sessionId === "M01-C1-O1") continue;
    const html = g05SessionBytes.get(sessionEntry.sessionId)!.toString("utf8");
    const manifestStart = html.indexOf(canonicalManifestMarker);
    const manifestEnd = html.indexOf("</script>", manifestStart + canonicalManifestMarker.length);
    assert(manifestStart >= 0 && manifestEnd > manifestStart, `${sessionEntry.sessionId} embeds its canonical manifest`);
    const manifest = JSON.parse(html.slice(manifestStart + canonicalManifestMarker.length, manifestEnd));
    const contentUri = `http://127.0.0.1:3000/ci-registered-material-${sessionEntry.sessionId}.html`;
    const registrationForSession = await api("/api/packages", cookies.admin, {
      packageCode: manifest.packageCode,
      subjectId: ids.subject,
      academicLevelId: ids.level,
      title: `CI Registered ${sessionEntry.sessionId}`,
      version: manifest.version,
      packageType: manifest.packageType,
      contentUri,
      contentSha256: sessionEntry.contentSha256,
      competencyIds: [ids.registeredCompetencyId],
    });
    assert(registrationForSession.status === 201,
      `${sessionEntry.sessionId} registers its exact fixture bytes: ${registrationForSession.status} ${JSON.stringify(registrationForSession.data)}`);
    const versionId = registrationForSession.data.version.id as string;
    extraFixturePackageVersionIds.push(versionId);
    extraFixturePackageIds.push(registrationForSession.data.package.id as string);
    const reviewSubmit = await api("/api/packages/review", cookies.admin, { packageVersionId: versionId, action: "submit_for_review" });
    assert(reviewSubmit.status === 200, `${sessionEntry.sessionId} enters package review`);
    for (let attempt = 0; attempt < 30; attempt++) {
      const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
      if (state.rows[0]?.publication_status === "review") break;
      await delay(50);
    }
    const reviewState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
    assert(reviewState.rows[0]?.publication_status === "review", `${sessionEntry.sessionId} review transition is durable before approval`);
    const approve = await api("/api/packages/review", cookies.admin, { packageVersionId: versionId, action: "approve" });
    assert(approve.status === 200, `${sessionEntry.sessionId} receives owner approval`);
    for (let attempt = 0; attempt < 30; attempt++) {
      const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
      if (state.rows[0]?.publication_status === "approved") break;
      await delay(50);
    }
    const approvedState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
    assert(approvedState.rows[0]?.publication_status === "approved", `${sessionEntry.sessionId} approval transition is durable before publication`);
    const publish = await api("/api/packages/publish", cookies.admin, { packageVersionId: versionId });
    assert(publish.status === 200, `${sessionEntry.sessionId} is published`);
    for (let attempt = 0; attempt < 30; attempt++) {
      const state = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
      if (state.rows[0]?.publication_status === "published") break;
      await delay(50);
    }
    const publishedState = await owner.query("SELECT publication_status FROM cadas.package_versions WHERE id=$1", [versionId]);
    assert(publishedState.rows[0]?.publication_status === "published", `${sessionEntry.sessionId} publication is durable before assignment`);
    const assignmentId = randomUUID();
    extraFixtureAssignmentIds.push(assignmentId);
    await owner.query(
      `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
       VALUES($1,$2,$3,$4,'available',$5)`,
      [assignmentId, ids.classId, versionId, `CI ${sessionEntry.sessionId} Assignment`, ids.teacher],
    );
    const started = await api("/api/learning/sessions", cookies.student, { assignmentId });
    assert((started.status === 200 || started.status === 201) && !!started.data.session?.id,
      `${sessionEntry.sessionId} creates a student session`);
    const sessionId = started.data.session.id as string;
    const launch = await api(`/api/learning/session?sessionId=${sessionId}`, cookies.student);
    assert(launch.status === 200 && launch.data.session?.content_uri === contentUri
      && launch.data.session?.content_sha256 === sessionEntry.contentSha256,
      `${sessionEntry.sessionId} launch preserves its exact URI and SHA-256`);
    const draftQuestionId = manifest.questions[0]?.id as string | undefined;
    assert(typeof draftQuestionId === "string", `${sessionEntry.sessionId} manifest exposes a canonical first question ID`);
    const draftText = `${sessionEntry.sessionId} draft and response lifecycle`;
    const checkpoint = await api("/api/learning/checkpoint", cookies.student, {
      sessionId, drafts: { [draftQuestionId]: { text: draftText } },
    });
    assert(checkpoint.status === 200 && checkpoint.data.saved === true, `${sessionEntry.sessionId} checkpoint saves`);
    const resume = await api(`/api/learning/session?sessionId=${sessionId}`, cookies.student);
    assert(resume.status === 200 && resume.data.session?.resume_state?.drafts?.[draftQuestionId]?.text === draftText,
      `${sessionEntry.sessionId} resumes its exact draft under manifest question ${draftQuestionId}`);
    const submission = await api("/api/learning/submissions", cookies.student, {
      sessionId, questionId: draftQuestionId, idempotencyKey: randomUUID(), response: { text: draftText },
    });
    assert(submission.status === 201 && submission.data.assessment?.outcome === "needs_review",
      `${sessionEntry.sessionId} answer is routed to teacher review`);
    const teacherReview = await api("/api/teacher/reviews", cookies.teacher, {
      submissionId: submission.data.submission.id, decision: "confirmed",
      notes: `CI same-artifact ${sessionEntry.sessionId} lifecycle review`,
    });
    assert(teacherReview.status === 201, `${sessionEntry.sessionId} teacher review is persisted`);
    const authoritative = await owner.query(
      "SELECT pv.content_sha256 FROM cadas.learning_sessions ls JOIN cadas.package_versions pv ON pv.id=ls.package_version_id WHERE ls.id=$1",
      [sessionId],
    );
    assert(authoritative.rows[0]?.content_sha256 === sessionEntry.contentSha256,
      `${sessionEntry.sessionId} retains the provenance hash after teacher review`);
  }
  console.log("SAME-ARTIFACT HTML LIFECYCLE PASS: O1/O2/O3 registration -> publish -> assignment -> student launch -> checkpoint/resume -> submission -> teacher review.");
  const draftSession = await api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignmentDraft });
  assert(draftSession.status === 404 && draftSession.data.error === "assignment_not_available",
    "student cannot start a learning session from an unpublished package assignment");

  await owner.query(
    `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
     VALUES($1,$2,$3,'CI HTTP Concurrent Assignment','available',$4)`,
    [ids.assignmentConcurrent, ids.classId, ids.versionId, ids.teacher],
  );
  const concurrentSessions = await Promise.all([
    api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignmentConcurrent }),
    api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignmentConcurrent }),
  ]);
  assert(concurrentSessions.every(x => x.status === 200 || x.status === 201) &&
    concurrentSessions.filter(x => x.status === 201).length === 1 &&
    concurrentSessions[0].data.session?.id === concurrentSessions[1].data.session?.id,
    "concurrent session creation produces exactly one durable session");
  const concurrentSessionCount = await owner.query(
    "SELECT count(*)::int AS total FROM cadas.learning_sessions WHERE assignment_id=$1 AND student_user_id=$2",
    [ids.assignmentConcurrent, ids.student],
  );
  assert(concurrentSessionCount.rows[0]?.total === 1, "concurrent session creation uniqueness in PostgreSQL");

  const createdSession = await api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignment });
  assert((createdSession.status === 200 || createdSession.status === 201) && createdSession.data.session?.status === "in_progress", "student creates or resumes the browser-created learning session");
  const sessionId = createdSession.data.session.id as string;
  const resumed = await api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignment });
  assert(resumed.status === 200 && resumed.data.resumed === true && resumed.data.session.id === sessionId, "session creation is idempotent/resumable");
  const sessionDetail = await api(`/api/learning/session?sessionId=${sessionId}`, cookies.student);
  assert(sessionDetail.status === 200 && sessionDetail.data.session?.can_submit === true, "student opens canonical learning session");
  const checkpoint = await api("/api/learning/checkpoint", cookies.student, { sessionId, drafts: { Q01: { selectedOption: "B" } } });
  assert(checkpoint.status === 200 && checkpoint.data.saved === true, "checkpoint save");
  const invalidCheckpoint = await api("/api/learning/checkpoint", cookies.student, { sessionId, drafts: { UNKNOWN: { text: "not canonical" } } });
  assert(invalidCheckpoint.status === 422, "checkpoint rejects non-canonical question IDs");
  const restored = await api(`/api/learning/session?sessionId=${sessionId}`, cookies.student);
  assert(restored.status === 200 && restored.data.session.resume_state.drafts.Q01.selectedOption === "B", "checkpoint restore");

  const unknownQuestion = await api("/api/learning/submissions", cookies.student, {
    sessionId, questionId: "Q99", idempotencyKey: randomUUID(), response: { selectedOption: "B" },
  });
  assert(unknownQuestion.status === 422, `submission rejects unknown canonical question IDs: ${unknownQuestion.status} ${JSON.stringify(unknownQuestion.data)}`);
  const invalidResponse = await api("/api/learning/submissions", cookies.student, {
    sessionId, questionId: "Q01", idempotencyKey: randomUUID(), response: { value: 42 },
  });
  assert(invalidResponse.status === 400, `submission rejects response-type mismatch: ${invalidResponse.status} ${JSON.stringify(invalidResponse.data)}`);
  const answer1Key = randomUUID();
  const answer1Body = { sessionId, questionId: "Q01", idempotencyKey: answer1Key, response: { selectedOption: "B" } };
  const answer1 = await api("/api/learning/submissions", cookies.student, answer1Body);
  assert(answer1.status === 201 && answer1.data.assessment?.outcome === "correct", `canonical answer evaluator via HTTP returned ${answer1.status}: ${JSON.stringify(answer1.data)}`);
  const duplicateAnswer = await api("/api/learning/submissions", cookies.student, answer1Body);
  assert(duplicateAnswer.status === 200 && duplicateAnswer.data.duplicate === true, "answer idempotent replay");
  const conflictingAnswer = await api("/api/learning/submissions", cookies.student, { ...answer1Body, response: { selectedOption: "A" } });
  assert(conflictingAnswer.status === 409, "idempotency key cannot be reused for a different answer");

  const answer2Body = { sessionId, questionId: "Q02", idempotencyKey: randomUUID(), response: { selectedOptions: ["A", "C"] } };
  const answer2 = await api("/api/learning/submissions", cookies.student, answer2Body);
  assert(answer2.status === 201 && answer2.data.assessment?.outcome === "partially_correct", "partial-credit answer evaluator via HTTP");
  const answer3Key = randomUUID();
  const answer3Body = { sessionId, questionId: "Q03", idempotencyKey: answer3Key, response: { value: "3.14" } };
  const concurrent = await Promise.all([
    api("/api/learning/submissions", cookies.student, answer3Body),
    api("/api/learning/submissions", cookies.student, answer3Body),
  ]);
  assert(concurrent.every(x => x.status === 200 || x.status === 201) && concurrent.filter(x => x.status === 201).length === 1, "concurrent duplicate answer creates exactly one submission");
  const answerCount = await owner.query("SELECT count(*)::int AS total FROM cadas.answer_submissions WHERE session_id=$1 AND question_id='Q03'", [sessionId]);
  assert(answerCount.rows[0]?.total === 1, "concurrent answer uniqueness in PostgreSQL");

  const eventId = randomUUID();
  const occurredAt = new Date().toISOString();
  const eventBody = { sessionId, eventId, eventType: "question.viewed", occurredAt, payload: { questionId: "Q01" } };
  const event1 = await api("/api/learning/events", cookies.student, eventBody);
  const eventReplay = await api("/api/learning/events", cookies.student, eventBody);
  assert(event1.status === 201 && eventReplay.status === 200 && eventReplay.data.duplicate === true, "event idempotent replay");
  const eventConflict = await api("/api/learning/events", cookies.student, { ...eventBody, payload: { questionId: "Q02" } });
  assert(eventConflict.status === 409, "event ID cannot be reused for different payload");
  const concurrentEventBody = { sessionId, eventId: randomUUID(), eventType: "question.viewed", occurredAt: new Date().toISOString(), payload: { questionId: "Q03" } };
  const concurrentEvents = await Promise.all([
    api("/api/learning/events", cookies.student, concurrentEventBody),
    api("/api/learning/events", cookies.student, concurrentEventBody),
  ]);
  assert(concurrentEvents.every(x => x.status === 200 || x.status === 201) &&
    concurrentEvents.filter(x => x.status === 201).length === 1,
    "concurrent duplicate event delivery persists exactly one event");

  const answer8 = await api("/api/learning/submissions", cookies.student, {
    sessionId, questionId: "Q08", idempotencyKey: randomUUID(), response: { text: "Jawaban uraian untuk dikoreksi guru." },
  });
  assert(answer8.status === 201 && answer8.data.assessment?.outcome === "needs_review", "long-text is routed to teacher review");
  const blockedCompletion = await api("/api/learning/events", cookies.student, {
    sessionId, eventId: randomUUID(), eventType: "session.completed", payload: { source: "ci_incomplete_attempt" },
  });
  assert(blockedCompletion.status === 409 &&
    blockedCompletion.data.error === "required_items_not_corrected" &&
    blockedCompletion.data.incompleteQuestionIds.includes("Q02") &&
    blockedCompletion.data.incompleteQuestionIds.includes("Q08"),
    "server blocks completion while required items are partial or need teacher review");
  const telemetryEvents = [
    { eventType: "method.standard_used", payload: { questionId: "Q01", methodId: "standard-v1" } },
    { eventType: "method.fast_used", payload: { questionId: "Q01", methodId: "fast-v1" } },
    { eventType: "hint.shown", payload: { questionId: "Q01" } },
    { eventType: "test.submitted", payload: { elapsedMs: 1250, questionCount: 3 } },
  ];
  for (const event of telemetryEvents) {
    const recorded = await api("/api/learning/events", cookies.student, {
      sessionId, eventId: randomUUID(), eventType: event.eventType, payload: event.payload,
    });
    assert(recorded.status === 201, `learning telemetry ${event.eventType} is accepted through HTTP: ${recorded.status} ${JSON.stringify(recorded.data)}`);
  }
  const studentReport = await api("/api/learning/intelligence", cookies.student);
  const dimensions = studentReport.data.reports?.[0]?.competencies?.[0]?.dimensions ?? [];
  assert(studentReport.status === 200 && dimensions.length === 6, "student six-dimension intelligence report");
  assert(dimensions.find((x: any) => x.key === "concept_understanding")?.evidenceCount === 3, "intelligence counts three unique assessed questions");
  assert(dimensions.find((x: any) => x.key === "standard_method")?.evidenceCount === 1 &&
    dimensions.find((x: any) => x.key === "fast_method")?.evidenceCount === 1,
    "standard and fast method telemetry remain separately attributable");
  assert(dimensions.find((x: any) => x.key === "independent_solving")?.status === "needs_support",
    "help event linked to an answered question is reflected as support needed");
  assert(dimensions.find((x: any) => x.key === "exam_fluency")?.value === 1250 &&
    dimensions.find((x: any) => x.key === "exam_fluency")?.status === "insufficient_evidence",
    "elapsed time is reported without unsupported fluency classification");
  assert(dimensions.find((x: any) => x.key === "retention")?.status === "insufficient_evidence",
    "retention is not inferred without delayed recall evidence");

  const queue = await api("/api/teacher/submissions", cookies.teacher);
  assert(queue.status === 200 && queue.data.submissions?.some((x: any) => x.submission_id === answer8.data.submission.id), "teacher sees scoped submission queue");
  const followUp = await api("/api/teacher/reviews", cookies.teacher, { submissionId: answer8.data.submission.id, decision: "needs_follow_up", notes: "CI follow-up" });
  assert(followUp.status === 201, "teacher requests follow-up");
  const reopened = await api("/api/learning/sessions", cookies.student, { assignmentId: ids.assignment });
  assert(reopened.status === 200 && reopened.data.followUpRequired === true && reopened.data.session.status === "in_progress", "student resumes after teacher follow-up");
  for (const submission of [answer1, answer2, concurrent.find(x => x.status === 201)!]) {
    const id = submission.data.submission.id as string;
    const review = await api("/api/teacher/reviews", cookies.teacher, { submissionId: id, decision: "confirmed", notes: "CI auto-assessed answer confirmed" });
    assert(review.status === 201, `teacher confirms submission ${id}`);
  }
  const corrected = await api("/api/teacher/reviews", cookies.teacher, { submissionId: answer8.data.submission.id, decision: "corrected", correctedScore: 80, notes: "CI teacher correction" });
  assert(corrected.status === 201, "teacher corrects long-text score");
  const completion = await api("/api/learning/events", cookies.student, {
    sessionId, eventId: randomUUID(), eventType: "session.completed", payload: { source: "ci_acceptance" },
  });
  assert(completion.status === 201, `session completion accepts all required items after teacher adjudication: ${completion.status} ${JSON.stringify(completion.data)}`);
  const mastery = await api("/api/teacher/mastery", cookies.teacher, { studentUserId: ids.student, competencyId: ids.competency, decision: "teacher_confirmed", notes: "CI mastery acceptance" });
  assert(mastery.status === 201, "teacher records evidence-scoped mastery decision");

  const guardianReport = await api("/api/learning/intelligence", cookies.guardian);
  assert(guardianReport.status === 200 && guardianReport.data.reports?.some((x: any) => x.studentUserId === ids.student), "guardian sees only linked student intelligence");
  const teacherReport = await api("/api/learning/intelligence", cookies.teacher);
  assert(teacherReport.status === 200 && teacherReport.data.reports?.some((x: any) => x.studentUserId === ids.student), "teacher sees class student intelligence");
  const academicReport = await api("/api/learning/intelligence", cookies.academic);
  assert(academicReport.status === 200 && academicReport.data.reports?.some((x: any) => x.studentUserId === ids.student), "academic sees student intelligence");
  const finalSession = await owner.query("SELECT status FROM cadas.learning_sessions WHERE id=$1", [sessionId]);
  assert(finalSession.rows[0]?.status === "submitted", "corrected completion event transitions assessed session to submitted");
  console.log("P2 HTTP API BACKTEST PASS: real Better Auth cookies, role-scoped endpoints, session create/resume and concurrency, canonical content validation, checkpoints, answer/event idempotency, concurrent duplicate submission/event, evaluator, teacher review/correction, mastery, intelligence report and PostgreSQL reconciliation.");
  }
} finally {
  if (server) await new Promise<void>(resolve => server!.close(() => resolve()));
  await cleanup().catch(error => { console.error("CI fixture cleanup failed:", error); throw error; });
  await owner.end();
}
