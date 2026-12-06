import type { CanonicalManifest } from "./learning-contract.js";

export type PrivateQuestionRubric = {
  questionId: string;
  maxScore: number;
  acceptedAnswers?: string[];
  numericAnswer?: number;
  numericTolerance?: number;
  correctOptionIds?: string[];
  correctValue?: boolean;
  correctOrder?: string[];
  correctMatches?: Record<string,string>;
  partialCredit?: boolean;
  minimumConfidence?: number;
};

export type AssessmentDecision = {
  evaluatorType: "deterministic" | "rubric";
  score: number | null;
  maxScore: number;
  outcome: "correct" | "partially_correct" | "incorrect" | "unverified" | "needs_review";
  confidence: number | null;
  rationale: Record<string, unknown>;
};

export function bindQuestionRubric(
  questionId: string,
  rubric: Omit<PrivateQuestionRubric, "questionId">,
): PrivateQuestionRubric {
  return { ...rubric, questionId };
}

const normalizeText = (value: string) => value.normalize("NFKC").trim().toLocaleLowerCase("id-ID").replace(/\s+/g, " ");
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function assessCanonicalResponse(
  question: CanonicalManifest["questions"][number],
  response: unknown,
  rubric: PrivateQuestionRubric,
): AssessmentDecision {
  const validMaxScore = Number.isFinite(rubric.maxScore) && rubric.maxScore > 0;
  const maxScore = validMaxScore ? rubric.maxScore : 0;
  const review = (reason: string): AssessmentDecision => ({
    evaluatorType: "rubric", score: null, maxScore, outcome: "needs_review", confidence: null,
    rationale: { reason, questionId: question.id, requiresTeacherReview: true },
  });
  if (!validMaxScore) return review("rubric_max_score_invalid");
  if (rubric.questionId !== question.id) return review("rubric_question_mismatch");
  if (question.responseType === "long_text") return review("long_text_requires_teacher_rubric_review");

  let ratio: number | null = null;
  let method = "exact";
  if (question.responseType === "single_choice" && rubric.correctOptionIds?.length === 1) {
    ratio = (response as {selectedOption?:string})?.selectedOption === rubric.correctOptionIds[0] ? 1 : 0;
  } else if (question.responseType === "multiple_choice" && rubric.correctOptionIds?.length) {
    const selected = (response as {selectedOptions?:string[]})?.selectedOptions;
    if (!Array.isArray(selected)) return review("response_shape_unverified");
    const correct = new Set(rubric.correctOptionIds);
    const chosen = new Set(selected);
    const exact = chosen.size === correct.size && [...correct].every(id => chosen.has(id));
    ratio = exact ? 1 : rubric.partialCredit
      ? clamp([...chosen].filter(id => correct.has(id)).length / correct.size - [...chosen].filter(id => !correct.has(id)).length / Math.max(1, question.options?.length ?? correct.size), 0, 1)
      : 0;
    method = rubric.partialCredit ? "multiple_choice_partial_credit" : "multiple_choice_exact";
  } else if (question.responseType === "numeric" && typeof rubric.numericAnswer === "number") {
    const raw = (response as {value?:unknown})?.value;
    const actual = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isFinite(actual)) return review("numeric_response_unparseable");
    const tolerance = Math.max(0, rubric.numericTolerance ?? 0);
    ratio = Math.abs(actual - rubric.numericAnswer) <= tolerance ? 1 : 0;
    method = "numeric_tolerance";
  } else if (question.responseType === "boolean" && typeof rubric.correctValue === "boolean") {
    ratio = (response as {value?:unknown})?.value === rubric.correctValue ? 1 : 0;
  } else if (question.responseType === "ordering" && rubric.correctOrder?.length) {
    const actual = (response as {order?:unknown})?.order;
    if (!Array.isArray(actual) || actual.some(item => typeof item !== "string")) return review("ordering_response_unverified");
    const matches = actual.filter((item,index) => item === rubric.correctOrder?.[index]).length;
    ratio = actual.length === rubric.correctOrder.length && rubric.partialCredit ? matches / rubric.correctOrder.length
      : actual.length === rubric.correctOrder.length && matches === rubric.correctOrder.length ? 1 : 0;
    method = rubric.partialCredit ? "ordering_position_partial_credit" : "ordering_exact";
  } else if (question.responseType === "matching" && rubric.correctMatches) {
    const actual = (response as {matches?:unknown})?.matches;
    if (!actual || typeof actual !== "object" || Array.isArray(actual)) return review("matching_response_unverified");
    const expected = Object.entries(rubric.correctMatches);
    const actualPairs = actual as Record<string,unknown>;
    const matches = expected.filter(([key,value]) => actualPairs[key] === value).length;
    const extraPairs = Object.keys(actualPairs).filter(key => !Object.hasOwn(rubric.correctMatches ?? {}, key)).length;
    const wrongPairs = expected.length - matches;
    const deductions = wrongPairs + extraPairs;
    ratio = rubric.partialCredit ? clamp((expected.length - deductions) / expected.length, 0, 1)
      : matches === expected.length && extraPairs === 0 && Object.keys(actualPairs).length === expected.length ? 1 : 0;
    method = rubric.partialCredit ? "matching_pair_partial_credit" : "matching_exact";
  } else if ((question.responseType === "short_text") && rubric.acceptedAnswers?.length) {
    const actual = (response as {text?:unknown})?.text;
    if (typeof actual !== "string") return review("text_response_unverified");
    ratio = rubric.acceptedAnswers.some(answer => normalizeText(answer) === normalizeText(actual)) ? 1 : 0;
    method = "normalized_accepted_text";
  } else {
    return review("rubric_missing_or_unsupported");
  }

  if (ratio === null) return review("assessment_unresolved");
  const score = Math.round(maxScore * ratio * 1000) / 1000;
  const outcome = ratio === 1 ? "correct" : ratio > 0 ? "partially_correct" : "incorrect";
  // Deterministic rule execution is not a calibrated probability of student understanding.
  // Never publish a made-up confidence score. If a rubric explicitly requires a
  // confidence threshold, route it to a teacher until a calibrated model exists.
  const confidence = null;
  if (rubric.minimumConfidence !== undefined) return review("confidence_calibration_unavailable");
  return {
    evaluatorType: method.includes("partial") || method.includes("normalized") || method.includes("tolerance") ? "rubric" : "deterministic",
    score, maxScore, outcome, confidence,
    rationale: { questionId: question.id, method, awardedRatio: ratio, maxScore, requiresTeacherReview: false },
  };
}
