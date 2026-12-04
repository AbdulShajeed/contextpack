import { describe, expect, it } from "vitest";
import { DECISION_MAX_LENGTH, parseDecisionText } from "./schema";

describe("parseDecisionText", () => {
  it("accepts and trims a decision", () => {
    expect(parseDecisionText("  Use localStorage first  ")).toEqual({
      success: true,
      text: "Use localStorage first",
    });
  });

  it("rejects empty and whitespace-only text", () => {
    for (const input of ["", "   "]) {
      const result = parseDecisionText(input);
      expect(result.success).toBe(false);
    }
  });

  it("accepts exactly the maximum length and rejects one more", () => {
    expect(parseDecisionText("a".repeat(DECISION_MAX_LENGTH)).success).toBe(true);
    const tooLong = parseDecisionText("a".repeat(DECISION_MAX_LENGTH + 1));
    expect(tooLong).toEqual({
      success: false,
      error: `Keep a decision under ${DECISION_MAX_LENGTH} characters.`,
    });
  });

  it("rejects input that is not a string", () => {
    expect(parseDecisionText(undefined).success).toBe(false);
    expect(parseDecisionText(42).success).toBe(false);
  });
});
