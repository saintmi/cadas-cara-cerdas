import { describe, expect, it } from "vitest";
import { checkLatexMathBlock, runDeterministicEssayMathChecks } from "./essay-math-checks";

describe("deterministic essay arithmetic checks", () => {
  it("verifies integer arithmetic with negative values", () => {
    expect(checkLatexMathBlock("m1", "3+(-2)=1")).toMatchObject({
      blockId: "m1",
      status: "verified",
      value: "1 = 1",
    });
  });

  it("detects an arithmetic contradiction instead of trusting the model", () => {
    expect(checkLatexMathBlock("m1", "3+(-2)=5")).toMatchObject({
      blockId: "m1",
      status: "contradiction",
      value: "1 = 5",
    });
  });

  it("parses nested LaTeX fractions exactly", () => {
    expect(checkLatexMathBlock("m1", "\\frac{1}{2}+\\frac{1}{2}=1")).toMatchObject({
      status: "verified",
      value: "1 = 1",
    });
  });

  it("supports implicit multiplication and parentheses", () => {
    expect(checkLatexMathBlock("m1", "3(2+1)=9")).toMatchObject({
      status: "verified",
      value: "9 = 9",
    });
  });

  it("keeps decimal arithmetic exact as rational values", () => {
    expect(checkLatexMathBlock("m1", "0.1+0.2=0.3")).toMatchObject({
      status: "verified",
      value: "3/10 = 3/10",
    });
  });

  it("treats division by zero as a contradiction", () => {
    expect(checkLatexMathBlock("m1", "2/0=1")).toMatchObject({
      status: "contradiction",
      reason: "division_by_zero",
    });
  });

  it("abstains on unsupported symbolic algebra rather than guessing", () => {
    expect(checkLatexMathBlock("m1", "x+2=7")).toMatchObject({
      status: "unsupported",
      reason: "unsupported_or_ambiguous_notation",
    });
  });

  it("returns no math checks for standard text-only keyboard responses", () => {
    expect(runDeterministicEssayMathChecks({ text: "Saya mengurangi kedua sisi dengan 2." })).toEqual([]);
  });

  it("checks math blocks in original response order", () => {
    const checks = runDeterministicEssayMathChecks({
      content: [
        { id: "p1", type: "text", text: "Langkah pertama." },
        { id: "m1", type: "math", latex: "3+2=5", display: "block" },
        { id: "m2", type: "math", latex: "3+2=6", display: "inline" },
      ],
    });
    expect(checks.map((item) => [item.blockId, item.status])).toEqual([
      ["m1", "verified"],
      ["m2", "contradiction"],
    ]);
  });
});
