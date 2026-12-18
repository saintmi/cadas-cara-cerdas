import type { VercelRequest,VercelResponse } from "./vercel-types.js";
import type { Readable } from "node:stream";
type Handler=(req:VercelRequest,res:VercelResponse)=>unknown;
type HandlerModule={default:Handler};
type Loader=()=>Promise<HandlerModule>;
const routes:Record<string,Loader>={
"/api/account/change-password":()=>import("../../api-handlers/account/change-password.js"),
"/api/academic/overview":()=>import("../../api-handlers/academic/overview.js"),
"/api/academic/rubrics":()=>import("../../api-handlers/academic/rubrics.js"),
"/api/assignments":()=>import("../../api-handlers/assignments/index.js"),
"/api/catalog":()=>import("../../api-handlers/catalog.js"),
"/api/classes":()=>import("../../api-handlers/classes/index.js"),
"/api/classes/teachers":()=>import("../../api-handlers/classes/teachers.js"),
"/api/competencies":()=>import("../../api-handlers/competencies.js"),
"/api/guardians/link":()=>import("../../api-handlers/guardians/link.js"),
"/api/guardians/students":()=>import("../../api-handlers/guardians/students.js"),
"/api/health":()=>import("../../api-handlers/health.js"),
"/api/learning/events":()=>import("../../api-handlers/learning/events.js"),
"/api/learning/intelligence":()=>import("../../api-handlers/learning/intelligence.js"),
"/api/learning/checkpoint":()=>import("../../api-handlers/learning/checkpoint.js"),
"/api/learning/session":()=>import("../../api-handlers/learning/session.js"),
"/api/learning/sessions":()=>import("../../api-handlers/learning/sessions.js"),
"/api/learning/submissions":()=>import("../../api-handlers/learning/submissions.js"),
"/api/me":()=>import("../../api-handlers/me.js"),
"/api/media/voice-studio":()=>import("../../api-handlers/media/voice-studio.js"),
"/api/packages":()=>import("../../api-handlers/packages/index.js"),
"/api/packages/publish":()=>import("../../api-handlers/packages/publish.js"),
"/api/packages/review":()=>import("../../api-handlers/packages/review.js"),
"/api/packages/trial":()=>import("../../api-handlers/packages/trial.js"),
"/api/packages/trial-reviewers":()=>import("../../api-handlers/packages/trial-reviewers.js"),
"/api/packages/upload":()=>import("../../api-handlers/packages/upload.js"),
"/api/packages/media-ingest":()=>import("../../api-handlers/packages/media-ingest.js"),
"/api/progress":()=>import("../../api-handlers/progress.js"),
"/api/staff":()=>import("../../api-handlers/staff/index.js"),
"/api/schedules":()=>import("../../api-handlers/schedules/index.js"),
"/api/students":()=>import("../../api-handlers/students/index.js"),
"/api/teacher/mastery":()=>import("../../api-handlers/teacher/mastery.js"),
"/api/teacher/reviews":()=>import("../../api-handlers/teacher/reviews.js"),
"/api/teacher/submissions":()=>import("../../api-handlers/teacher/submissions.js")
};
const DEFAULT_BODY_LIMIT=1048576,PACKAGE_UPLOAD_BODY_LIMIT=4*1048576;
export function restoreOriginalRequestUrl(req:VercelRequest):string{
 const incoming=new URL(req.url??"/","http://vercel.internal");
 const route=incoming.searchParams.get("__cadasPath");
 if(route===null)return incoming.pathname.replace(/\/$/,"")||"/";
 incoming.searchParams.delete("__cadasPath");
 const path=("/api/"+route.replace(/^\/+/, "")).replace(/\/$/,"")||"/api";
 req.url=path+(incoming.searchParams.size?"?"+incoming.searchParams.toString():"");
 return path;
}
export function resolveApiPath(url:string):string{try{return new URL(url,"http://vercel.internal").pathname.replace(/\/$/,"")||"/"}catch{return"/"}}
export function populateApiQuery(req:VercelRequest):void{const u=new URL(req.url??"/","http://vercel.internal");const q:VercelRequest["query"]={...req.query};delete q.__cadasPath;for(const k of new Set(u.searchParams.keys())){const v=u.searchParams.getAll(k);q[k]=v.length>1?v:v[0]}req.query=q}
export async function parseJsonBody(req:VercelRequest,limit:number):Promise<void>{if(req.body!==undefined&&req.body!==null)return;const ct=String(req.headers["content-type"]??"").toLowerCase();if(!ct.includes("application/json")&&!ct.includes("+json"))return;const n=Number(req.headers["content-length"]??0);if(Number.isFinite(n)&&n>limit)throw Object.assign(new Error(),{statusCode:413});const chunks:Buffer[]=[];let total=0;for await(const chunk of req as unknown as Readable){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);total+=b.length;if(total>limit)throw Object.assign(new Error(),{statusCode:413});chunks.push(b)}if(!total)return;try{req.body=JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown}catch{throw Object.assign(new Error(),{statusCode:400})}}
export async function dispatchApiRequest(req:VercelRequest,res:VercelResponse):Promise<unknown>{
 try{
  const p=restoreOriginalRequestUrl(req);
  if(p==="/api/auth"||p.startsWith("/api/auth/")){const m=await import("../../api-handlers/auth/[...all].js");return m.default(req,res)}
  const load=routes[p];if(!load)return res.status(404).json({error:"not_found"});
  populateApiQuery(req);await parseJsonBody(req,p==="/api/packages/upload"?PACKAGE_UPLOAD_BODY_LIMIT:DEFAULT_BODY_LIMIT);
  const m=await load();return await m.default(req,res);
 }catch(e){const s=typeof e==="object"&&e!==null&&"statusCode"in e?Number((e as {statusCode:unknown}).statusCode):500;if(s===413)return res.status(413).json({error:"payload_too_large"});if(s===400)return res.status(400).json({error:"invalid_json"});return res.status(500).json({error:"internal_server_error"})}
}
export const apiRoutePaths=Object.freeze([...Object.keys(routes),"/api/auth/*"]);
