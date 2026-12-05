import type { VercelRequest, VercelResponse } from "./vercel-types";
import type { Readable } from "node:stream";
type Handler=(req:VercelRequest,res:VercelResponse)=>unknown;
type HandlerModule={default:Handler};
type Loader=()=>Promise<HandlerModule>;
const routes:Record<string,Loader>={
"/api/account/change-password":()=>import("../../api-handlers/account/change-password"),
"/api/assignments":()=>import("../../api-handlers/assignments/index"),
"/api/catalog":()=>import("../../api-handlers/catalog"),
"/api/classes":()=>import("../../api-handlers/classes/index"),
"/api/classes/teachers":()=>import("../../api-handlers/classes/teachers"),
"/api/competencies":()=>import("../../api-handlers/competencies"),
"/api/guardians/link":()=>import("../../api-handlers/guardians/link"),
"/api/guardians/students":()=>import("../../api-handlers/guardians/students"),
"/api/health":()=>import("../../api-handlers/health"),
"/api/learning/events":()=>import("../../api-handlers/learning/events"),
"/api/learning/session":()=>import("../../api-handlers/learning/session"),
"/api/learning/sessions":()=>import("../../api-handlers/learning/sessions"),
"/api/learning/submissions":()=>import("../../api-handlers/learning/submissions"),
"/api/me":()=>import("../../api-handlers/me"),
"/api/packages":()=>import("../../api-handlers/packages/index"),
"/api/packages/publish":()=>import("../../api-handlers/packages/publish"),
"/api/packages/upload":()=>import("../../api-handlers/packages/upload"),
"/api/progress":()=>import("../../api-handlers/progress"),
"/api/staff":()=>import("../../api-handlers/staff/index"),
"/api/students":()=>import("../../api-handlers/students/index"),
"/api/teacher/mastery":()=>import("../../api-handlers/teacher/mastery"),
"/api/teacher/reviews":()=>import("../../api-handlers/teacher/reviews"),
"/api/teacher/submissions":()=>import("../../api-handlers/teacher/submissions")
};
const DEFAULT_BODY_LIMIT=1048576,PACKAGE_UPLOAD_BODY_LIMIT=4*1048576;
export function resolveApiPath(url:string):string{try{return new URL(url,"http://vercel.internal").pathname.replace(/\/$/,"")||"/"}catch{return"/"}}
export function populateApiQuery(req:VercelRequest):void{const u=new URL(req.url??"/","http://vercel.internal");const q:VercelRequest["query"]={...req.query};for(const k of new Set(u.searchParams.keys())){const v=u.searchParams.getAll(k);q[k]=v.length>1?v:v[0]}req.query=q}
export async function parseJsonBody(req:VercelRequest,limit:number):Promise<void>{if(req.body!==undefined&&req.body!==null)return;const ct=String(req.headers["content-type"]??"").toLowerCase();if(!ct.includes("application/json")&&!ct.includes("+json"))return;const n=Number(req.headers["content-length"]??0);if(Number.isFinite(n)&&n>limit)throw Object.assign(new Error(),{statusCode:413});const chunks:Buffer[]=[];let total=0;for await(const chunk of req as unknown as Readable){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);total+=b.length;if(total>limit)throw Object.assign(new Error(),{statusCode:413});chunks.push(b)}if(!total)return;try{req.body=JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown}catch{throw Object.assign(new Error(),{statusCode:400})}}
export async function dispatchApiRequest(req:VercelRequest,res:VercelResponse):Promise<unknown>{
 const p=resolveApiPath(req.url??"/");
 try{
  if(p==="/api/auth"||p.startsWith("/api/auth/")){const m=await import("../../api-handlers/auth/[...all]");return m.default(req,res)}
  const load=routes[p];if(!load)return res.status(404).json({error:"not_found"});
  populateApiQuery(req);await parseJsonBody(req,p==="/api/packages/upload"?PACKAGE_UPLOAD_BODY_LIMIT:DEFAULT_BODY_LIMIT);
  const m=await load();return await m.default(req,res);
 }catch(e){const s=typeof e==="object"&&e!==null&&"statusCode"in e?Number((e as {statusCode:unknown}).statusCode):500;if(s===413)return res.status(413).json({error:"payload_too_large"});if(s===400)return res.status(400).json({error:"invalid_json"});return res.status(500).json({error:"internal_server_error"})}
}
export const apiRoutePaths=Object.freeze([...Object.keys(routes),"/api/auth/*"]);
