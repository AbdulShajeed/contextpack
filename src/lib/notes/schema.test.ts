import { describe, expect, it } from "vitest";
import { NOTE_MAX_LENGTH, newNoteSchema, parseNewNote } from "./schema";

describe("newNoteSchema", () => {
  it("trims surrounding whitespace", () => {
    expect(newNoteSchema.parse({ text: "  Ship it  " })).toEqual({
      text: "Ship it",
    });
  });

  it("accepts a note at exactly the maximum length", () => {
    expect(
      newNoteSchema.safeParse({ text: "a".repeat(NOTE_MAX_LENGTH) }).success,
    ).toBe(true);
  });

  it("rejects a note over the maximum length", () => {
    expect(
      newNoteSchema.safeParse({ text: "a".repeat(NOTE_MAX_LENGTH + 1) }).success,
    ).toBe(false);
  });
});

describe("parseNewNote", () => {
  it("returns the trimmed text for valid input", () => {
    expect(parseNewNote("  Use Postgres later ")).toEqual({
      success: true,
      text: "Use Postgres later",
    });
  });

  it("returns a friendly error for empty or whitespace-only input", () => {
    for (const input of ["", "   \n "]) {
      expect(parseNewNote(input)).toEqual({
        success: false,
        error: "Write something before adding the note.",
      });
    }
  });

  it("returns an error for a note that is too long", () => {
    const result = parseNewNote("a".repeat(NOTE_MAX_LENGTH + 1));
    expect(result).toEqual({
      success: false,
      error: `Keep a note under ${NOTE_MAX_LENGTH} characters.`,
    });
  });

  it("returns an error when the value is not text (e.g. a missing form field)", () => {
    expect(parseNewNote(null).success).toBe(false);
  });
});
