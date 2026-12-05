"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EmptyState, NotesIcon } from "@/components/empty-state";
import { PanelSkeleton } from "@/components/skeleton";
import { formatDateTime } from "@/lib/format-date";
import { createNotesRepository } from "@/lib/notes/repository";
import { NOTE_MAX_LENGTH, parseNewNote } from "@/lib/notes/schema";
import { createLocalRepository } from "@/lib/projects/repository";
import type { Note } from "@/lib/projects/types";

function notesRepository() {
  return createNotesRepository(createLocalRepository());
}

export function NotesPanel({ projectId }: { projectId: string }) {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    notesRepository()
      .list(projectId)
      .then((loaded) => {
        if (!cancelled) setNotes(loaded);
      })
      .catch(() => {
        if (!cancelled) setNotes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseNewNote(text);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setError(null);
    try {
      const repository = notesRepository();
      await repository.add(projectId, result.text);
      setNotes(await repository.list(projectId));
      setText("");
    } catch {
      setError("Could not save the note. Check that browser storage is available.");
    }
  }

  async function handleRemove(noteId: string) {
    try {
      const repository = notesRepository();
      await repository.remove(projectId, noteId);
      setNotes(await repository.list(projectId));
    } catch {
      setError("Could not delete the note. Check that browser storage is available.");
    }
  }

  return (
    <section aria-labelledby="notes-heading" className="flex flex-col gap-4">
      <h2 id="notes-heading" className="text-sm font-medium">
        Notes
      </h2>

      <form onSubmit={handleAdd} className="flex flex-col gap-2">
        <label htmlFor="note-text" className="sr-only">
          New note
        </label>
        <textarea
          id="note-text"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="A decision, a constraint, something the model keeps forgetting..."
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "note-error" : undefined}
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900"
        />
        {error && (
          <p
            id="note-error"
            role="alert"
            className="text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}
        <p className="text-xs text-zinc-500">
          Start a note with <code>Q:</code> or <code>?</code> to mark it as an
          open question for the context pack.
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            {text.length}/{NOTE_MAX_LENGTH}
          </span>
          <button
            type="submit"
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Add note
          </button>
        </div>
      </form>

      {notes === null ? (
        <PanelSkeleton label="Loading notes" />
      ) : notes.length === 0 ? (
        <EmptyState icon={<NotesIcon />} title="No notes yet" titleAs="h3">
          <p>
            Jot down constraints, reminders, or anything the model keeps
            forgetting. Add the first one above.
          </p>
          <p className="mt-3">
            Start a note with <code>Q:</code> or <code>?</code> and it will show
            up as an open question in the context pack.
          </p>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="min-w-0">
                <p className="whitespace-pre-wrap break-words text-sm leading-6">
                  {note.text}
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  {formatDateTime(note.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(note.id)}
                aria-label={`Delete note: ${note.text.slice(0, 40)}`}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
