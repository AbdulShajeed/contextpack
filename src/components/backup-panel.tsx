"use client";

import { useEffect, useRef, useState } from "react";
import { downloadBackup } from "@/lib/backup/export";
import { restoreBackup } from "@/lib/backup/restore";
import {
  parseBackupJson,
  type BackupFile,
} from "@/lib/backup/schema";
import { createLocalRepository } from "@/lib/projects/repository";
import type { Project } from "@/lib/projects/types";

const buttonClass =
  "rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900";

/**
 * Download every project as a JSON file, or replace them with a previously
 * saved backup after a confirm step.
 */
export function BackupPanel({
  projects,
  onRestored,
}: {
  projects: Project[];
  onRestored: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    if (pending) dialogRef.current?.focus();
  }, [pending]);

  useEffect(() => {
    if (!pending) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !restoring) setPending(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, restoring]);

  function handleDownload() {
    setError(null);
    downloadBackup(projects);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setMessage(null);
    setPending(null);

    let text: string;
    try {
      text = await file.text();
    } catch {
      setError("Could not read that file.");
      return;
    }

    const result = parseBackupJson(text);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setPending(result.data);
  }

  async function confirmRestore() {
    if (!pending) return;
    setRestoring(true);
    setError(null);
    try {
      await restoreBackup(createLocalRepository(), pending);
      const count = pending.projects.length;
      setMessage(
        count === 1
          ? "Restored 1 project from the backup."
          : `Restored ${count} projects from the backup.`,
      );
      setPending(null);
      onRestored();
    } catch {
      setError(
        "Could not restore the backup. Check that browser storage is available.",
      );
    } finally {
      setRestoring(false);
    }
  }

  const pendingCount = pending?.projects.length ?? 0;

  return (
    <section
      aria-labelledby="backup-heading"
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
    >
      <div>
        <h2 id="backup-heading" className="text-sm font-medium">
          Backup
        </h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Download a JSON file of every project, or restore one to replace what
          is stored in this browser.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={projects.length === 0}
          className={buttonClass}
        >
          Download backup
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={restoring}
          className={buttonClass}
        >
          Restore from file
        </button>
        <input
          ref={fileInput}
          id="backup-file"
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Backup file"
          onChange={handleFileChange}
        />
      </div>

      {projects.length === 0 && !pending && (
        <p className="text-xs text-zinc-500">
          Create a project before downloading a backup, or restore one from a
          file.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {message && !pending && (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          {message}
        </p>
      )}

      {pending && (
        <div
          ref={dialogRef}
          role="alertdialog"
          tabIndex={-1}
          aria-labelledby="restore-title"
          aria-describedby="restore-description"
          className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30"
        >
          <p id="restore-title" className="text-sm font-medium">
            Restore {pendingCount}{" "}
            {pendingCount === 1 ? "project" : "projects"} from this file?
          </p>
          <p id="restore-description" className="text-sm leading-6">
            This will replace every project currently stored in this browser.
            Download a backup first if you want to keep what you have. Press
            Escape to cancel.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={confirmRestore}
              disabled={restoring}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
            >
              {restoring ? "Restoring..." : "Yes, replace my projects"}
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              disabled={restoring}
              className={buttonClass}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
