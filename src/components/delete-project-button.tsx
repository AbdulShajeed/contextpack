"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createLocalRepository } from "@/lib/projects/repository";

/**
 * Two-step delete: the first click only asks for confirmation, so a project
 * is never removed by a single accidental click.
 */
export function DeleteProjectButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (confirming) dialogRef.current?.focus();
  }, [confirming]);

  useEffect(() => {
    if (!confirming) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !deleting) setConfirming(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirming, deleting]);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await createLocalRepository().remove(id);
      router.push("/projects");
    } catch {
      setError("Could not delete the project. Check that browser storage is available.");
      setDeleting(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
      >
        Delete project
      </button>
    );
  }

  return (
    <div
      ref={dialogRef}
      role="alertdialog"
      tabIndex={-1}
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
      className="flex flex-col gap-3 rounded-2xl border border-red-300 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/30"
    >
      <p id="delete-title" className="text-sm font-medium">
        Delete <strong>{title}</strong>?
      </p>
      <p id="delete-description" className="text-sm leading-6">
        Its brief, instructions, decisions and notes will be removed from this
        browser. This cannot be undone. Press Escape to keep the project.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
        >
          {deleting ? "Deleting..." : "Yes, delete it"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={deleting}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Keep project
        </button>
      </div>
    </div>
  );
}
