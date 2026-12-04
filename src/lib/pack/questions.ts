import type { Note } from "@/lib/projects/types";

const MARKER = /^\s*(?:q\s*:|question\s*:|\?)\s*/i;

/**
 * A note is an open question when it starts with "Q:", "Question:" or "?",
 * so a question can be marked while typing without a separate field.
 */
export function isQuestionNote(note: Pick<Note, "text">): boolean {
  return MARKER.test(note.text);
}

/** The question text of a note, without the marker. */
export function questionText(note: Pick<Note, "text">): string {
  return note.text.replace(MARKER, "").trim();
}

/**
 * Open questions from a project's notes, oldest first (the order they were
 * asked). Notes that only contain a marker are ignored.
 */
export function collectOpenQuestions(notes: Pick<Note, "text">[]): string[] {
  return notes
    .filter(isQuestionNote)
    .map(questionText)
    .filter((text) => text.length > 0);
}
