"use client";

import { useEffect, useRef, useState } from "react";

const RESET_AFTER_MS = 2000;

type CopyState = "idle" | "copied" | "failed";

/** Copies the given text to the clipboard and shows "Copied" for a moment. */
export function CopyPackButton({ text }: { text: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), RESET_AFTER_MS);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
    >
      <span aria-live="polite">
        {state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Copy failed, select the text instead"
            : "Copy as Markdown"}
      </span>
    </button>
  );
}
