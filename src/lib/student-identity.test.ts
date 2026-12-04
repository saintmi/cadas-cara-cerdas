import { describe, expect, it } from "vitest";
import { buildStudentTechnicalEmail } from "./student-identity";

describe("buildStudentTechnicalEmail", () => {
  it("uses the internal UUID and CADAS technical domain", () => {
    expect(
      buildStudentTechnicalEmail("550e8400-e29b-41d4-a716-446655440000"),
    ).toBe(
      "student.550e8400-e29b-41d4-a716-446655440000@accounts.lescadas.site",
    );
  });

  it("accepts an explicitly configured technical domain", () => {
    expect(
      buildStudentTechnicalEmail(
        "550e8400-e29b-41d4-a716-446655440000",
        "accounts.example.org",
      ),
    ).toContain("@accounts.example.org");
  });

  it("rejects a non-UUID identity", () => {
    expect(() => buildStudentTechnicalEmail("andi125")).toThrow();
  });

  it("rejects an invalid domain", () => {
    expect(() =>
      buildStudentTechnicalEmail(
        "550e8400-e29b-41d4-a716-446655440000",
        "bad domain",
      ),
    ).toThrow();
  });
});
