import {beforeAll,describe,expect,it} from "vitest";
import {Readable} from "node:stream";
import type {VercelRequest} from "./vercel-types";
let r:typeof import("./api-router");
let bridge:typeof import("./learning-bridge");
let contract:typeof import("./learning-contract");
let normalizeDatabaseConnectionString:typeof import("./database-url").normalizeDatabaseConnectionString;
let extractCanonicalManifestFromHtml:typeof import("./learning-contract").extractCanonicalManifestFromHtml;
beforeAll(async()=>{process.env.DATABASE_URL="postgresql://test:test@localhost:5432/test";process.env.BETTER_AUTH_SECRET="test-secret-that-is-long-enough-for-unit-tests";process.env.CADAS_PROVISIONING_SECRET="test-provisioning-secret-long-enough-for-unit-tests";process.env.BETTER_AUTH_URL="http://localhost:3000";r=await import("./api-router");bridge=await import("./learning-bridge");contract=await import("./learning-contract");normalizeDatabaseConnectionString=(await import("./database-url")).normalizeDatabaseConnectionString;extractCanonicalManifestFromHtml=(await import("./learning-contract")).extractCanonicalManifestFromHtml});
function req(url:string,body:string){const s=Readable.from(body?[Buffer.from(body)]:[]);Object.assign(s,{url,method:"POST",headers:{"content-type":"application/json"},query:{},body:undefined});return s as unknown as VercelRequest}
describe("API router",()=>{
 it("maps every original API route",()=>{
  expect(r.apiRoutePaths).toHaveLength(34);
  for(const path of ["/api/account/change-password","/api/academic/overview","/api/academic/rubrics","/api/assignments","/api/catalog","/api/classes","/api/classes/teachers","/api/competencies","/api/guardians/link","/api/guardians/students","/api/health","/api/learning/events","/api/learning/intelligence","/api/learning/checkpoint","/api/learning/session","/api/learning/sessions","/api/learning/submissions","/api/me","/api/media/voice-studio","/api/packages","/api/packages/publish","/api/packages/review","/api/packages/trial","/api/packages/trial-reviewers","/api/packages/upload","/api/packages/media-ingest","/api/progress","/api/staff","/api/schedules","/api/students","/api/teacher/mastery","/api/teacher/reviews","/api/teacher/submissions","/api/auth/*"]) expect(r.apiRoutePaths).toContain(path);
  expect(r.resolveApiPath("/api/learning/session/?sessionId=s1")).toBe("/api/learning/session");
  expect(r.resolveApiPath("/api/auth/sign-in/email")).toBe("/api/auth/sign-in/email");
 });
 it("restores the original route and preserves repeated query parameters",()=>{
  const q=req("/api/dispatch?__cadasPath=learning%2Fsession&sessionId=s1&tag=a&tag=b","");
  expect(r.restoreOriginalRequestUrl(q)).toBe("/api/learning/session");
  expect(q.url).toBe("/api/learning/session?sessionId=s1&tag=a&tag=b");
  r.populateApiQuery(q);
  expect(q.query.sessionId).toBe("s1");
  expect(q.query.tag).toEqual(["a","b"]);
 });
 it("parses JSON and enforces the normal body limit",async()=>{
  const q=req("/api/learning/events",'{"event":"answer"}');
  await r.parseJsonBody(q,1024);
  expect(q.body).toEqual({event:"answer"});
  await expect(r.parseJsonBody(req("/api/learning/events",'{"x":"12345"}'),4)).rejects.toMatchObject({statusCode:413});
 });
 it("accepts the package upload limit and rejects a payload beyond it",async()=>{
  const limit=4*1024*1024;
  const accepted=JSON.stringify({html:"x".repeat(limit-20)});
  expect(Buffer.byteLength(accepted)).toBeLessThanOrEqual(limit);
  const q=req("/api/packages/upload",accepted);
  await r.parseJsonBody(q,limit);
  expect((q.body as {html:string}).html.length).toBe(limit-20);
  const oversized=JSON.stringify({html:"x".repeat(limit)});
  await expect(r.parseJsonBody(req("/api/packages/upload",oversized),limit)).rejects.toMatchObject({statusCode:413});
 });
 it("rejects malformed JSON",async()=>{
  await expect(r.parseJsonBody(req("/api/learning/events","{"),1024)).rejects.toMatchObject({statusCode:400});
 });
});

describe("Learning Player message origin",()=> {
 it("accepts only the exact HTTPS package origin and rejects the app origin",()=>{
  const appOrigin="https://lescadas.site";
  const contentUri="https://abc123.public.blob.vercel-storage.com/cadas/package/index.html";
  expect(bridge.getTrustedLearningOrigin(contentUri,appOrigin)).toBe("https://abc123.public.blob.vercel-storage.com");
  expect(bridge.isTrustedLearningOrigin("https://abc123.public.blob.vercel-storage.com",contentUri,appOrigin)).toBe(true);
  expect(bridge.isTrustedLearningOrigin("https://evil.example.test",contentUri,appOrigin)).toBe(false);
  expect(bridge.isAllowedLearningContentUri("https://evil.example.test/package.html")).toBe(false);
  expect(bridge.isTrustedLearningOrigin("null","https://cdn.example.test/cadas/package/index.html",appOrigin)).toBe(false);
  expect(bridge.isTrustedLearningOrigin("https://lescadas.site","https://lescadas.site/package.html",appOrigin)).toBe(false);
  expect(bridge.getTrustedLearningOrigin("http://abc.public.blob.vercel-storage.com/package.html",appOrigin)).toBeNull();
  expect(bridge.getTrustedLearningOrigin("https://user:pass@abc.public.blob.vercel-storage.com/package.html",appOrigin)).toBeNull();
  expect(bridge.getTrustedLearningOrigin("not-a-url",appOrigin)).toBeNull();
 });
});

describe("Canonical learning contract",()=>{
 const valid={schemaVersion:"1.0",packageCode:"CADAS-MATH-G04-S1-C01",version:"1.0.0",packageType:"core_learning",competencies:[],questions:[{id:"Q01",responseType:"single_choice",prompt:"2 + 2 = ?",options:[{id:"A",text:"3"},{id:"B",text:"4"}]}]};
 it("accepts a valid canonical manifest and resolves its question",()=>{
  expect(contract.validateCanonicalManifest(valid).success).toBe(true);
  expect(contract.findCanonicalQuestion(valid,"Q01")?.responseType).toBe("single_choice");
 });
 it("rejects duplicate question IDs and unknown question IDs",()=>{
  expect(contract.validateCanonicalManifest({...valid,questions:[...valid.questions,...valid.questions]}).success).toBe(false);
  expect(contract.findCanonicalQuestion(valid,"Q99")).toBeNull();
 });
 it("validates matching and ordering response option identities",()=>{
  const matching={...valid.questions[0],responseType:"matching" as const,options:[{id:"L1",text:"Kiri"},{id:"R1",text:"Kanan"}]};
  expect(contract.validateResponseForQuestion(matching,{matches:{L1:"R1"}}).success).toBe(true);
  expect(contract.validateResponseForQuestion(matching,{matches:{L1:"UNKNOWN"}}).success).toBe(false);
  const ordering={...valid.questions[0],responseType:"ordering" as const,options:[{id:"A",text:"A"},{id:"B",text:"B"}]};
  expect(contract.validateResponseForQuestion(ordering,{order:["B","A"]}).success).toBe(true);
  expect(contract.validateResponseForQuestion(ordering,{order:["A","A"]}).success).toBe(false);
 });
 it("accepts curriculum competency codes in the HTML manifest",()=>{
  expect(contract.validateCanonicalManifest({...valid,competencies:["M4-S1-B1-A"]}).success).toBe(true);
 });
 it("rejects private answer keys from student-facing manifests",()=>{
  expect(contract.validateCanonicalManifest({...valid,answerKey:{Q01:"B"}}).success).toBe(false);
  expect(contract.validateCanonicalManifest({...valid,questions:[{...valid.questions[0],correctAnswer:"4"}]}).success).toBe(false);
 });
 it("validates event-specific payload requirements",()=>{
  expect(contract.validateLearningEventPayload("question.viewed",{questionId:"Q01"}).success).toBe(true);
  expect(contract.validateLearningEventPayload("question.viewed",{}).success).toBe(false);
  expect(contract.validateLearningEventPayload("game.completed",{activityId:"G01"}).success).toBe(true);
 });
});

describe("Canonical response validation",()=>{
 it("accepts response structures matching the declared type",()=>{
  expect(contract.validateCanonicalResponse("single_choice",{selectedOption:"A"}).success).toBe(true);
  expect(contract.validateCanonicalResponse("multiple_choice",{selectedOptions:["A","B"]}).success).toBe(true);
  expect(contract.validateCanonicalResponse("numeric",{value:42}).success).toBe(true);
 });
 it("rejects response structures that do not match the declared type",()=>{
  expect(contract.validateCanonicalResponse("single_choice",{text:"A"}).success).toBe(false);
  expect(contract.validateCanonicalResponse("boolean",{value:"true"}).success).toBe(false);
 });
});

describe("Canonical option integrity",()=>{
 const question={id:"Q1",responseType:"single_choice" as const,prompt:"Choose",options:[{id:"A",text:"Alpha"},{id:"B",text:"Beta"}]};
 const multi={...question,responseType:"multiple_choice" as const};
 it("rejects option IDs that are not part of the pinned question",()=>{
  expect(contract.validateResponseForQuestion(question,{selectedOption:"C"}).success).toBe(false);
  expect(contract.validateResponseForQuestion(question,{selectedOption:"A"}).success).toBe(true);
 });
 it("rejects unknown and duplicate multiple-choice selections",()=>{
  expect(contract.validateResponseForQuestion(multi,{selectedOptions:["A","C"]}).success).toBe(false);
  expect(contract.validateResponseForQuestion(multi,{selectedOptions:["A","A"]}).success).toBe(false);
  expect(contract.validateResponseForQuestion(multi,{selectedOptions:["A","B"]}).success).toBe(true);
 });
});

describe("PostgreSQL connection SSL mode",()=>{
 it("upgrades legacy SSL aliases to verify-full",()=>{
  const url=normalizeDatabaseConnectionString("postgresql://user:pass@host/db?sslmode=require");
  expect(new URL(url).searchParams.get("sslmode")).toBe("verify-full");
 });
 it("preserves explicit local and modern SSL modes",()=>{
  expect(new URL(normalizeDatabaseConnectionString("postgresql://user:pass@localhost/db?sslmode=disable")).searchParams.get("sslmode")).toBe("disable");
  expect(new URL(normalizeDatabaseConnectionString("postgresql://user:pass@host/db?sslmode=verify-full")).searchParams.get("sslmode")).toBe("verify-full");
 });
});

describe("Canonical HTML manifest extraction",()=>{
 it("extracts a typed manifest regardless of attribute order or quote style",()=>{
  const manifest={schemaVersion:"1.0",packageCode:"CI-PKG",version:"1.0.0",packageType:"core_learning",competencies:[],questions:[{id:"Q1",responseType:"short_text",prompt:"Question"}]};
  const json=JSON.stringify(manifest);
  expect(extractCanonicalManifestFromHtml('<script type="application/cadas+json" id="cadas-manifest">'+json+'</script>').success).toBe(true);
  expect(extractCanonicalManifestFromHtml("<script id='cadas-manifest' type='application/cadas+json'>"+json+"</script>").success).toBe(true);
 });
 it("rejects missing, duplicated, wrongly typed, and malformed manifests",()=>{
  expect(extractCanonicalManifestFromHtml("<html></html>").success).toBe(false);
  expect(extractCanonicalManifestFromHtml('<script type="application/cadas+json" id="cadas-manifest">{}</script><script type="application/cadas+json" id="cadas-manifest">{}</script>').success).toBe(false);
  expect(extractCanonicalManifestFromHtml('<script type="text/plain" id="cadas-manifest">{}</script>').success).toBe(false);
  expect(extractCanonicalManifestFromHtml('<script type="application/cadas+json" id="cadas-manifest">{</script>').success).toBe(false);
  expect(extractCanonicalManifestFromHtml('<script type="application/cadas+json" id="cadas-manifest">{"schemaVersion":"1.0","packageCode":"CI-PKG","version":"1.0.0","packageType":"core_learning","competencies":[],"questions":[{"id":"Q1","responseType":"short_text","prompt":"Q"}]}</script><script>const correctAnswer = "A";</script>').success).toBe(false);
 });
});
