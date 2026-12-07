import { describe, expect, it } from "vitest";
import { stableJson } from "./stable-json";

describe("stableJson", () => {
  it("canonicalizes object key order recursively", () => {
    expect(stableJson({ b: 2, a: { y: 1, x: 0 } })).toBe(stableJson({ a: { x: 0, y: 1 }, b: 2 }));
  });
  it("preserves array order and scalar values", () => {
    expect(stableJson({ answers: ["A", "B"], empty: null })).not.toBe(stableJson({ answers: ["B", "A"], empty: null }));
    expect(stableJson({ value: true, count: 2 })).toBe('{"count":2,"value":true}');
  });
});
