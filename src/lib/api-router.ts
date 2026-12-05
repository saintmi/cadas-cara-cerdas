import type { VercelRequest, VercelResponse } from "./vercel-types";
import type { Readable } from "node:stream";
import accountChangePassword from "../../api-handlers/account/change-password";
import assignments from "../../api-handlers/assignments/index";
import authHandler from "../../api-handlers/auth/[...all]";
import catalog from "../../api-handlers/catalog";
import classes from "../../api-handlers/classes/index";
import classTeachers from "../../api-handlers/classes/teachers";
import competencies from "../../api-handlers/competencies";
import guardianLink from "../../api-handlers/guardians/link";
import guardianStudents from "../../api-handlers/guardians/students";
import health from "../../api-handlers/health";
import learningEvents from "../../api-handlers/learning/events";
import learningSession from "../../api-handlers/learning/session";
import learningSessions from "../../api-handlers/learning/sessions";
import learningSubmissions from "../../api-handlers/learning/submissions";
import me from "../../api-handlers/me";
import packages from "../../api-handlers/packages/index";
import packagePublish from "../../api-handlers/packages/publish";
import packageUpload from "../../api-handlers/packages/upload";
import progress from "../../api-handlers/progress";
import staff from "../../api-handlers/staff/index";
import students from "../../api-handlers/students/index";
import teacherMastery from "../../api-handlers/teacher/mastery";
import teacherReviews from "../../api-handlers/teacher/reviews";
import teacherSubmissions from "../../api-handlers/teacher/submissions";
type Handler=(req:VercelRequest,res:VercelResponse)=>unknown;
const routes:Record<string,Handler>={"/api/account/change-password":accountChangePassword,"/api/assignments":assignments,"/api/catalog":catalog,"/api/classes":classes,"/api/classes/teachers":classTeachers,"/api/competencies":competencies,"/api/guardians/link":guardianLink,"/api/guardians/students":guardianStudents,"/api/health":health,"/api/learning/events":learningEvents,"/api/learning/session":learningSession,"/api/learning/sessions":learningSessions,"/api/learning/submissions":learningSubmissions,"/api/me":me,"/api/packages":packages,"/api/packages/publish":packagePublish,"/api/packages/upload":packageUpload,"/api/progress":progress,"/api/staff":staff,"/api/students":students,"/api/teacher/mastery":teacherMastery,"/api/teacher/reviews":teacherReviews,"/api/teacher/submissions":teacherSubmissions};
const DEFAULT_BODY_LIMIT=1048576, PACKAGE_UPLOAD_BODY_LIMIT=4*1048576;
export function resolveApiPath(url:string):string{try{return new URL(url,"http://vercel.internal").pathname.replace(/\/$/,"")||"/"}catch{return"/"}}
export function populateApiQuery(req:VercelRequest):void{const u=new URL(req.url??"/","http://vercel.internal");const q:VercelRequest["query"]={...req.query};for(const k of new Set(u.searchParams.keys())){const v=u.searchParams.getAll(k);q[k]=v.length>1?v:v[0]}req.query=q}
export async function parseJsonBody(req:VercelRequest,limit:number):Promise<void>{if(req.body!==undefined&&req.body!==null)return;const ct=String(req.headers["content-type"]??"").toLowerCase();if(!ct.includes("application/json")&&!ct.includes("+json"))return;const n=Number(req.headers["content-length"]??0);if(Number.isFinite(n)&&n>limit)throw Object.assign(new Error(),{statusCode:413});const chunks:Buffer[]=[];let total=0;for await(const chunk of req as unknown as Readable){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);total+=b.length;if(total>limit)throw Object.assign(new Error(),{statusCode:413});chunks.push(b)}if(!total)return;try{req.body=JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown}catch{throw Object.assign(new Error(),{statusCode:400})}}
export async function dispatchApiRequest(req:VercelRequest,res:VercelResponse):Promise<unknown>{const p=resolveApiPath(req.url??"/");if(p==="/api/auth"||p.startsWith("/api/auth/"))return authHandler(req,res);const h=routes[p];if(!h)return res.status(404).json({error:"not_found"});try{populateApiQuery(req);await parseJsonBody(req,p==="/api/packages/upload"?PACKAGE_UPLOAD_BODY_LIMIT:DEFAULT_BODY_LIMIT);return await h(req,res)}catch(e){const s=typeof e==="object"&&e!==null&&"statusCode"in e?Number((e as {statusCode:unknown}).statusCode):500;if(s===413)return res.status(413).json({error:"payload_too_large"});if(s===400)return res.status(400).json({error:"invalid_json"});return res.status(500).json({error:"internal_server_error"})}}
export const apiRoutePaths=Object.freeze([...Object.keys(routes),"/api/auth/*"]);
