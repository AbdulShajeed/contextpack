import { z } from "zod";

export const DECISION_MAX_LENGTH = 500;

/** Validates the text of a decision. Trims surrounding space. */
export const decisionTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write the decision before saving it.")
    .max(
      DECISION_MAX_LENGTH,
      `Keep a decision under ${DECISION_MAX_LENGTH} characters.`,
    ),
});

export type DecisionTextResult =
  | { success: true; text: string }
  | { success: false; error: string };

/** Validates form input and returns the first error message, if any. */
export function parseDecisionText(input: unknown): DecisionTextResult {
  const result = decisionTextSchema.safeParse({ text: input });
  if (result.success) return { success: true, text: result.data.text };
  return {
    success: false,
    error: result.error.issues[0]?.message ?? "Invalid decision.",
  };
}
