import { describe, expect, it } from "vitest";
import { freeEssayResponseSchema, validateCanonicalResponse, validateResponseForQuestion } from "./learning-contract";

const valid = {
  schema_version: "cadas.free_essay.v1",
  revision: 1,
  content: [
    { id: "paragraph-1", type: "text", text: "Saya kelompokkan suku terlebih dahulu." },
    { id: "equation-1", type: "math", latex: "3(x+2)=21", display: "block" },
    { id: "paragraph-2", type: "text", text: "Kemudian kedua sisi dibagi tiga." },
  ],
};

describe("Free Essay Composer v1 contract", () => {
  it("accepts ordered mixed prose and math blocks and preserves raw LaTeX", () => {
    const parsed = freeEssayResponseSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.content[1]).toMatchObject({ type: "math", latex: "3(x+2)=21" });
  });
  it("keeps legacy long-text responses backward compatible", () => {
    expect(validateCanonicalResponse("long_text", { text: "Jawaban lama" }).success).toBe(true);
  });
  it("accepts new schema through the canonical long-text response type", () => {
    expect(validateCanonicalResponse("long_text", valid).success).toBe(true);
    expect(validateResponseForQuestion({ id:"ESSAY-1", responseType:"long_text", prompt:"Jelaskan langkahmu." } as never, valid).success).toBe(true);
  });
  it("rejects duplicate block IDs and unsupported block fields", () => {
    const duplicate = { ...valid, content: [valid.content[0], { ...valid.content[1], id: "paragraph-1" }] };
    expect(freeEssayResponseSchema.safeParse(duplicate).success).toBe(false);
    expect(freeEssayResponseSchema.safeParse({ ...valid, score: 100 }).success).toBe(false);
  });
  it("rejects empty essays and oversized block content", () => {
    expect(freeEssayResponseSchema.safeParse({ ...valid, content: [{ id:"empty", type:"text", text:"  " }] }).success).toBe(false);
    expect(freeEssayResponseSchema.safeParse({ ...valid, content: [{ id:"long", type:"text", text:"x".repeat(10001) }] }).success).toBe(false);
  });
  it("preserves malformed LaTeX for a controlled needs-review path", () => {
    const response = { ...valid, content: [{ id:"math-1", type:"math", latex:"\\frac{", display:"block" }] };
    const parsed = freeEssayResponseSchema.safeParse(response);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.content[0]).toMatchObject({ latex:"\\frac{" });
  });
});
