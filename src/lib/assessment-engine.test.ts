import { describe, expect, it } from "vitest";
import { assessCanonicalResponse, bindQuestionRubric } from "./assessment-engine";
import type { CanonicalManifest } from "./learning-contract";

const question = (responseType: CanonicalManifest["questions"][number]["responseType"]) => ({
  id: "Q1", responseType, prompt: "Fixture question",
  options: [{id:"A",text:"A"},{id:"B",text:"B"},{id:"C",text:"C"}],
}) as CanonicalManifest["questions"][number];

describe("assessCanonicalResponse", () => {
  it("scores a correct single choice deterministically", () => {
    const result = assessCanonicalResponse(question("single_choice"), {selectedOption:"B"}, {questionId:"Q1",maxScore:10,correctOptionIds:["B"]});
    expect(result).toMatchObject({score:10,maxScore:10,outcome:"correct",evaluatorType:"deterministic"});
  });
  it("binds the database question id to a stored rubric before scoring", () => {
    const storedRubric = { maxScore: 1, correctOptionIds: ["B"] };
    const bound = bindQuestionRubric("Q1", storedRubric);
    expect(assessCanonicalResponse(question("single_choice"), {selectedOption:"B"}, bound))
      .toMatchObject({score:1,maxScore:1,outcome:"correct"});
  });
  it("does not award credit for a wrong single choice", () => {
    const result = assessCanonicalResponse(question("single_choice"), {selectedOption:"A"}, {questionId:"Q1",maxScore:10,correctOptionIds:["B"]});
    expect(result).toMatchObject({score:0,outcome:"incorrect"});
  });
  it("supports explicit multiple-choice partial credit without exceeding max score", () => {
    const result = assessCanonicalResponse(question("multiple_choice"), {selectedOptions:["A","B"]}, {questionId:"Q1",maxScore:8,correctOptionIds:["A","B"],partialCredit:true});
    expect(result).toMatchObject({score:8,outcome:"correct"});
    const partial = assessCanonicalResponse(question("multiple_choice"), {selectedOptions:["A","C"]}, {questionId:"Q1",maxScore:8,correctOptionIds:["A","B"],partialCredit:true});
    expect(partial.score).toBeGreaterThan(0);
    expect(partial.score).toBeLessThan(8);
  });
  it("normalizes accepted text but does not guess synonyms", () => {
    const exact = assessCanonicalResponse(question("short_text"), {text:"  EMPAT "}, {questionId:"Q1",maxScore:5,acceptedAnswers:["empat"]});
    const unknown = assessCanonicalResponse(question("short_text"), {text:"four"}, {questionId:"Q1",maxScore:5,acceptedAnswers:["empat"]});
    expect(exact.outcome).toBe("correct");
    expect(unknown.outcome).toBe("incorrect");
  });
  it("uses explicit numeric tolerance only", () => {
    const result = assessCanonicalResponse(question("numeric"), {value:"3.14"}, {questionId:"Q1",maxScore:4,numericAnswer:3.14,numericTolerance:0.001});
    expect(result.outcome).toBe("correct");
  });
  it("does not emit fabricated confidence for deterministic outcomes", () => {
    const result = assessCanonicalResponse(question("single_choice"), {selectedOption:"B"}, {questionId:"Q1",maxScore:1,correctOptionIds:["B"]});
    expect(result.confidence).toBeNull();
    expect(result.outcome).toBe("correct");
  });
  it("routes confidence-threshold rubrics to teacher review until calibrated confidence exists", () => {
    const result = assessCanonicalResponse(question("single_choice"), {selectedOption:"B"}, {questionId:"Q1",maxScore:1,correctOptionIds:["B"],minimumConfidence:0.9});
    expect(result).toMatchObject({outcome:"needs_review",score:null,confidence:null});
    expect(result.rationale).toMatchObject({reason:"confidence_calibration_unavailable",requiresTeacherReview:true});
  });
  it("scores boolean and ordering responses against explicit rubric data", () => {
    const boolean = assessCanonicalResponse(question("boolean"), {value:true}, {questionId:"Q1",maxScore:2,correctValue:true});
    const ordering = assessCanonicalResponse(question("ordering"), {order:["A","B","C"]}, {questionId:"Q1",maxScore:3,correctOrder:["A","B","C"]});
    expect(boolean).toMatchObject({score:2,outcome:"correct"});
    expect(ordering).toMatchObject({score:3,outcome:"correct"});
  });
  it("scores exact matching and rejects malformed matching data safely", () => {
    const exact = assessCanonicalResponse(question("matching"), {matches:{A:"B",B:"C"}}, {questionId:"Q1",maxScore:2,correctMatches:{A:"B",B:"C"}});
    const malformed = assessCanonicalResponse(question("matching"), {matches:null}, {questionId:"Q1",maxScore:2,correctMatches:{A:"B"}});
    expect(exact).toMatchObject({score:2,outcome:"correct"});
    expect(malformed).toMatchObject({score:null,outcome:"needs_review"});
  });
  it("routes long text and missing rubrics to teacher review", () => {
    expect(assessCanonicalResponse(question("long_text"), {text:"reasoned work"}, {questionId:"Q1",maxScore:10}).outcome).toBe("needs_review");
    expect(assessCanonicalResponse(question("numeric"), {value:2}, {questionId:"Q1",maxScore:10}).score).toBeNull();
  });
  it("routes invalid maximum scores to teacher review", () => {
    const result = assessCanonicalResponse(question("single_choice"), {selectedOption:"A"}, {questionId:"Q1",maxScore:0,correctOptionIds:["A"]});
    expect(result.outcome).toBe("needs_review");
    expect(result.score).toBeNull();
  });
  it("penalizes extra matching pairs instead of awarding full credit", () => {
    const result = assessCanonicalResponse(question("matching"), {matches:{L1:"R1",EXTRA:"R2"}}, {questionId:"Q1",maxScore:10,correctMatches:{L1:"R1"},partialCredit:true});
    expect(result.score).toBe(0);
    expect(result.outcome).toBe("incorrect");
  });
  it("never silently scores a mismatched rubric", () => {
    expect(assessCanonicalResponse(question("single_choice"), {selectedOption:"A"}, {questionId:"OTHER",maxScore:1,correctOptionIds:["A"]}).outcome).toBe("needs_review");
  });
});
