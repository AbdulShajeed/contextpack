"use client";

import { useEffect, useRef, useState } from "react";
import { createLocalRepository } from "@/lib/projects/repository";
import { INSTRUCTIONS_MAX_LENGTH } from "@/lib/projects/schema";

/** How long to wait after the last keystroke before saving. */
export const AUTOSAVE_DELAY_MS = 600;

type SaveStatus = "saved" | "unsaved" | "error";

const statusLabel: Record<SaveStatus, string> = {
  saved: "Saved",
  unsaved: "Saving...",
  error: "Could not save. Check that browser storage is available.",
};

/**
 * Standing rules for the model. Saves automatically shortly after you stop
 * typing, and once more if you leave the page with unsaved changes.
 */
export function InstructionsEditor({
  projectId,
  initialValue,
}: {
  projectId: string;
  initialValue: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const savedValue = useRef(initialValue);
  const latestValue = useRef(initialValue);

  useEffect(() => {
    if (value === savedValue.current) return;
    const timer = setTimeout(async () => {
      try {
        await createLocalRepository().update(projectId, { instructions: value });
        savedValue.current = value;
        setStatus(latestValue.current === value ? "saved" : "unsaved");
      } catch {
        setStatus("error");
      }
    }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [projectId, value]);

  useEffect(() => {
    return () => {
      if (latestValue.current === savedValue.current) return;
      void createLocalRepository()
        .update(projectId, { instructions: latestValue.current })
        .catch(() => {});
    };
  }, [projectId]);

  const remaining = INSTRUCTIONS_MAX_LENGTH - value.length;

  return (
    <section aria-labelledby="instructions-heading" className="flex flex-col gap-2">
      <h2 id="instructions-heading" className="text-sm font-medium">
        <label htmlFor="instructions-text">Instructions</label>
      </h2>
      <textarea
        id="instructions-text"
        value={value}
        rows={8}
        maxLength={INSTRUCTIONS_MAX_LENGTH}
        onChange={(event) => {
          latestValue.current = event.target.value;
          setValue(event.target.value);
          setStatus("unsaved");
        }}
        placeholder="Standing rules for the model, e.g. tone, format, things to avoid..."
        aria-describedby="instructions-meta"
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm leading-6 outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900"
      />
      <div
        id="instructions-meta"
        className="flex items-center justify-between text-xs text-zinc-500"
      >
        <span
          role="status"
          className={status === "error" ? "text-red-600 dark:text-red-400" : undefined}
        >
          {statusLabel[status]}
        </span>
        <span className={remaining <= 100 ? "text-amber-600 dark:text-amber-400" : undefined}>
          {value.length}/{INSTRUCTIONS_MAX_LENGTH} characters
        </span>
      </div>
    </section>
  );
}
