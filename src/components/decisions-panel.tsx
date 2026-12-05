"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DecisionsIcon, EmptyState } from "@/components/empty-state";
import { PanelSkeleton } from "@/components/skeleton";
import { formatDateTime } from "@/lib/format-date";
import { createDecisionsRepository } from "@/lib/decisions/repository";
import { DECISION_MAX_LENGTH, parseDecisionText } from "@/lib/decisions/schema";
import { createLocalRepository } from "@/lib/projects/repository";
import type { Decision } from "@/lib/projects/types";

function decisionsRepository() {
  return createDecisionsRepository(createLocalRepository());
}

const fieldClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900";

const smallButtonClass =
  "shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800";

export function DecisionsPanel({ projectId }: { projectId: string }) {
  const [decisions, setDecisions] = useState<Decision[] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    decisionsRepository()
      .list(projectId)
      .then((loaded) => {
        if (!cancelled) setDecisions(loaded);
      })
      .catch(() => {
        if (!cancelled) setDecisions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseDecisionText(text);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setError(null);
    try {
      const repository = decisionsRepository();
      await repository.add(projectId, result.text);
      setDecisions(await repository.list(projectId));
      setText("");
    } catch {
      setError("Could not save the decision. Check that browser storage is available.");
    }
  }

  function startEdit(decision: Decision) {
    setEditingId(decision.id);
    setEditText(decision.text);
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditError(null);
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) return;
    const result = parseDecisionText(editText);
    if (!result.success) {
      setEditError(result.error);
      return;
    }
    try {
      const repository = decisionsRepository();
      await repository.update(projectId, editingId, result.text);
      setDecisions(await repository.list(projectId));
      cancelEdit();
    } catch {
      setEditError("Could not update the decision. Check that browser storage is available.");
    }
  }

  async function handleRemove(decisionId: string) {
    try {
      const repository = decisionsRepository();
      await repository.remove(projectId, decisionId);
      setDecisions(await repository.list(projectId));
      if (editingId === decisionId) cancelEdit();
    } catch {
      setError("Could not remove the decision. Check that browser storage is available.");
    }
  }

  return (
    <section aria-labelledby="decisions-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="decisions-heading" className="text-sm font-medium">
          Decisions
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          Things already settled, so the model does not reopen them.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2">
        <label htmlFor="decision-text" className="sr-only">
          New decision
        </label>
        <textarea
          id="decision-text"
          rows={2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="We use localStorage until accounts exist, because..."
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "decision-error" : undefined}
          className={fieldClass}
        />
        {error && (
          <p
            id="decision-error"
            role="alert"
            className="text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            {text.length}/{DECISION_MAX_LENGTH}
          </span>
          <button
            type="submit"
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Add decision
          </button>
        </div>
      </form>

      {decisions === null ? (
        <PanelSkeleton label="Loading decisions" />
      ) : decisions.length === 0 ? (
        <EmptyState icon={<DecisionsIcon />} title="No decisions yet" titleAs="h3">
          <p>
            Record what is already settled so the model does not reopen it. Add
            the first one above.
          </p>
          <p className="mt-3">
            Each decision becomes a <code>Decided:</code> line in the context
            pack.
          </p>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {decisions.map((decision) => (
            <li
              key={decision.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              {editingId === decision.id ? (
                <form onSubmit={handleSaveEdit} className="flex flex-col gap-2">
                  <label htmlFor="decision-edit" className="sr-only">
                    Edit decision
                  </label>
                  <textarea
                    id="decision-edit"
                    rows={2}
                    autoFocus
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.preventDefault();
                        cancelEdit();
                      }
                    }}
                    aria-invalid={editError ? true : undefined}
                    aria-describedby={editError ? "decision-edit-error" : undefined}
                    className={fieldClass}
                  />
                  {editError && (
                    <p
                      id="decision-edit-error"
                      role="alert"
                      className="text-sm text-red-600 dark:text-red-400"
                    >
                      {editError}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={cancelEdit} className={smallButtonClass}>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
                    >
                      Save
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {decision.text}
                    </p>
                    <p className="mt-2 text-xs text-zinc-500">
                      {formatDateTime(decision.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(decision)}
                      aria-label={`Edit decision: ${decision.text.slice(0, 40)}`}
                      className={smallButtonClass}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(decision.id)}
                      aria-label={`Remove decision: ${decision.text.slice(0, 40)}`}
                      className={`${smallButtonClass} hover:text-red-600`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
