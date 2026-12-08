import { z } from "zod";

const privateAnswerKeyNames = new Set([
  "answer", "answers", "answerkey", "correct", "iscorrect",
  "correctanswer", "correctanswers", "correctoption", "correctoptions",
  "correctoptionid", "correctoptionids", "correctchoice", "correctchoices",
  "expectedanswer", "expectedanswers", "solutionkey", "scoringkey",
]);

function containsPrivateAnswerKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsPrivateAnswerKey);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(([key, child]) => {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    return privateAnswerKeyNames.has(normalized) || containsPrivateAnswerKey(child);
  });
}

export const packageTypeSchema = z.enum(["core_learning","game_practice","teacher_test","mastery","reinforcement_bridge"]);
export const responseTypeSchema = z.enum(["single_choice","multiple_choice","short_text","numeric","boolean","matching","ordering","long_text"]);

export const canonicalQuestionSchema = z.object({
  id: z.string().trim().min(1).max(160),
  responseType: responseTypeSchema,
  prompt: z.string().trim().min(1).max(12000),
  options: z.array(z.object({ id:z.string().min(1).max(80), text:z.string().min(1).max(2000) }).passthrough()).max(30).optional(),
  required: z.boolean().optional(),
}).passthrough().superRefine((q,ctx)=>{
  if(["single_choice","multiple_choice"].includes(q.responseType) && (!q.options || q.options.length<2)){
    ctx.addIssue({code:"custom",path:["options"],message:"Choice questions require at least two options"});
  }
  if(q.options && new Set(q.options.map(x=>x.id)).size!==q.options.length){
    ctx.addIssue({code:"custom",path:["options"],message:"Option IDs must be unique"});
  }
});

export const canonicalManifestSchema = z.object({
  schemaVersion: z.literal("1.0"),
  packageCode: z.string().trim().min(3).max(80),
  version: z.string().trim().min(1).max(32),
  packageType: packageTypeSchema,
  competencies: z.array(z.string().trim().min(1).max(120)).max(100),
  questions: z.array(canonicalQuestionSchema).min(1).max(500),
}).passthrough().superRefine((manifest,ctx)=>{
  const ids=manifest.questions.map(q=>q.id);
  if(new Set(ids).size!==ids.length) ctx.addIssue({code:"custom",path:["questions"],message:"Question IDs must be unique"});
  if(containsPrivateAnswerKey(manifest)) ctx.addIssue({code:"custom",path:["questions"],message:"Private answer keys must not be embedded in student HTML"});
});

export type CanonicalManifest = z.infer<typeof canonicalManifestSchema>;

export function validateCanonicalManifest(value: unknown) {
  return canonicalManifestSchema.safeParse(value);
}

export function findCanonicalQuestion(manifest: unknown, questionId: string) {
  const parsed=validateCanonicalManifest(manifest);
  if(!parsed.success) return null;
  return parsed.data.questions.find(q=>q.id===questionId) ?? null;
}

const eventPayloadSchemas = {
  "session.started": z.object({}).passthrough(),
  "session.resumed": z.object({}).passthrough(),
  "session.completed": z.object({}).passthrough(),
  "question.viewed": z.object({questionId:z.string().min(1).max(160)}).passthrough(),
  "answer.submitted": z.object({questionId:z.string().min(1).max(160)}).passthrough(),
  "hint.shown": z.object({questionId:z.string().min(1).max(160)}).passthrough(),
  "explanation.shown": z.object({questionId:z.string().min(1).max(160)}).passthrough(),
  "game.completed": z.object({activityId:z.string().min(1).max(160)}).passthrough(),
  "test.started": z.object({}).passthrough(),
  "test.submitted": z.object({ elapsedMs:z.number().int().nonnegative().optional(), questionCount:z.number().int().positive().optional() }).passthrough(),
  "method.standard_used": z.object({ questionId:z.string().min(1).max(160), methodId:z.string().min(1).max(120) }).passthrough(),
  "method.fast_used": z.object({ questionId:z.string().min(1).max(160), methodId:z.string().min(1).max(120) }).passthrough(),
} as const;

export function validateLearningEventPayload(eventType:keyof typeof eventPayloadSchemas,payload:unknown) {
  return eventPayloadSchemas[eventType].safeParse(payload);
}


export const freeEssayTextBlockSchema = z.object({
  id: z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/),
  type: z.literal("text"),
  text: z.string().max(10000),
}).strict();

export const freeEssayMathBlockSchema = z.object({
  id: z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/),
  type: z.literal("math"),
  latex: z.string().min(1).max(2000),
  display: z.enum(["block","inline"]),
}).strict();

export const freeEssayResponseSchema = z.object({
  schema_version: z.literal("cadas.free_essay.v1"),
  revision: z.number().int().positive().max(1000000),
  content: z.array(z.discriminatedUnion("type", [
    freeEssayTextBlockSchema,
    freeEssayMathBlockSchema,
  ])).min(1).max(50),
}).strict().superRefine((value,ctx) => {
  const ids = value.content.map(block => block.id);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({code:"custom",path:["content"],message:"Essay block IDs must be unique"});
  }
  if (!value.content.some(block => block.type === "text" ? block.text.trim().length > 0 : block.latex.trim().length > 0)) {
    ctx.addIssue({code:"custom",path:["content"],message:"Essay response must contain text or a math expression"});
  }
});

const responseSchemas = {
  single_choice: z.object({selectedOption:z.string().min(1).max(80)}),
  multiple_choice: z.object({selectedOptions:z.array(z.string().min(1).max(80)).min(1).max(30)}),
  short_text: z.object({text:z.string().max(12000)}),
  numeric: z.object({value:z.union([z.number().finite(),z.string().max(100)])}),
  boolean: z.object({value:z.boolean()}),
  matching: z.object({matches:z.record(z.string(),z.string())}),
  ordering: z.object({order:z.array(z.string().min(1).max(80)).min(1).max(100)}),
  long_text: z.union([
    z.object({text:z.string().max(20000)}).strict(),
    freeEssayResponseSchema,
  ]),
} as const;

export function validateCanonicalResponse(responseType: keyof typeof responseSchemas, response: unknown) {
  return responseSchemas[responseType].safeParse(response);
}

export function validateResponseForQuestion(question: CanonicalManifest["questions"][number], response: unknown) {
  const parsed = validateCanonicalResponse(question.responseType, response);
  if (!parsed.success) return parsed;
  const optionIds = new Set((question.options ?? []).map(option => option.id));
  if (question.responseType === "single_choice") {
    const selected = (parsed.data as {selectedOption:string}).selectedOption;
    if (!optionIds.has(selected)) return { success:false as const, error:"unknown_option_id" };
  }
  if (question.responseType === "multiple_choice") {
    const selected = (parsed.data as {selectedOptions:string[]}).selectedOptions;
    if (new Set(selected).size !== selected.length || selected.some(id => !optionIds.has(id))) {
      return { success:false as const, error:"unknown_or_duplicate_option_id" };
    }
  }
  if (question.responseType === "ordering") {
    const order = (parsed.data as {order:string[]}).order;
    if (new Set(order).size !== order.length || order.some(id => !optionIds.has(id))) {
      return { success:false as const, error:"unknown_or_duplicate_order_option_id" };
    }
  }
  if (question.responseType === "matching") {
    const matches = (parsed.data as {matches:Record<string,string>}).matches;
    const pairs = Object.entries(matches);
    if (!pairs.length || pairs.some(([left,right]) => !optionIds.has(left) || !optionIds.has(right))) {
      return { success:false as const, error:"unknown_or_empty_matching_option_id" };
    }
  }
  return parsed;
}

export function extractCanonicalManifestFromHtml(html: string): { success: true; manifest: unknown } | { success: false; error: string } {
  const lowerHtml = html.toLowerCase();
  const doubleMarker = 'id="cadas-manifest"';
  const singleMarker = "id='cadas-manifest'";
  const doubleIndex = lowerHtml.indexOf(doubleMarker);
  const singleIndex = lowerHtml.indexOf(singleMarker);
  const duplicateDouble = doubleIndex >= 0 && lowerHtml.indexOf(doubleMarker, doubleIndex + doubleMarker.length) >= 0;
  const duplicateSingle = singleIndex >= 0 && lowerHtml.indexOf(singleMarker, singleIndex + singleMarker.length) >= 0;
  const markerIndexes = [doubleIndex, singleIndex].filter(index => index >= 0);
  if (markerIndexes.length !== 1 || duplicateDouble || duplicateSingle) {
    return { success:false, error:"canonical_manifest_missing_or_duplicated" };
  }
  const manifestIndex = markerIndexes[0];
  const scriptStart = lowerHtml.lastIndexOf("<script", manifestIndex);
  const scriptOpenEnd = lowerHtml.indexOf(">", manifestIndex);
  const scriptCloseStart = lowerHtml.indexOf("</script>", scriptOpenEnd);
  const scriptOpenTag = scriptStart >= 0 && scriptOpenEnd >= 0 ? lowerHtml.slice(scriptStart, scriptOpenEnd + 1) : "";
  if (scriptStart < 0 || scriptOpenEnd < 0 || scriptCloseStart < 0 ||
      !(scriptOpenTag.includes('type="application/cadas+json"') || scriptOpenTag.includes("type='application/cadas+json'"))) {
    return { success:false, error:"canonical_manifest_missing_or_duplicated" };
  }
  const privateKeyPattern = /(?:["']?(?:answerKey|correctAnswer|correctOption|correctOptions|expectedAnswer|solutionKey|scoringKey|correctChoice)["']?\s*[:=])/i;
  let cursor = 0;
  while (true) {
    const open = lowerHtml.indexOf("<script", cursor);
    if (open < 0) break;
    const openEnd = lowerHtml.indexOf(">", open);
    const close = lowerHtml.indexOf("</script>", openEnd);
    if (openEnd < 0 || close < 0) break;
    const isManifestScript = open === scriptStart;
    if (!isManifestScript && privateKeyPattern.test(html.slice(openEnd + 1, close))) {
      return { success:false, error:"private_answer_key_detected_in_student_html" };
    }
    cursor = close + 9;
  }
  try {
    return { success:true, manifest:JSON.parse(html.slice(scriptOpenEnd + 1, scriptCloseStart)) };
  } catch {
    return { success:false, error:"canonical_manifest_invalid_json" };
  }
}
