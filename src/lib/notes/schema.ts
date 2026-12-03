import { z } from "zod";

export const NOTE_MAX_LENGTH = 1000;

/** Validates the text of a new note. Trims surrounding space. */
export const newNoteSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write something before adding the note.")
    .max(NOTE_MAX_LENGTH, `Keep a note under ${NOTE_MAX_LENGTH} characters.`),
});

export type NewNoteResult =
  | { success: true; text: string }
  | { success: false; error: string };

/** Validates form input and returns the first error message, if any. */
export function parseNewNote(input: unknown): NewNoteResult {
  const result = newNoteSchema.safeParse({ text: input });
  if (result.success) return { success: true, text: result.data.text };
  return {
    success: false,
    error: result.error.issues[0]?.message ?? "Invalid note.",
  };
}
