"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createLocalRepository } from "@/lib/projects/repository";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900";

export function ProjectForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const brief = String(data.get("brief") ?? "").trim();

    if (!title) {
      setError("Give your project a title.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await createLocalRepository().create({ title, brief });
      router.push("/projects");
    } catch {
      setError("Could not save the project. Check that browser storage is available.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder="e.g. Pricing page redesign"
          autoComplete="off"
          aria-describedby={error ? "form-error" : undefined}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="brief" className="text-sm font-medium">
          Brief
        </label>
        <textarea
          id="brief"
          name="brief"
          rows={6}
          placeholder="What is this project, who is it for and what does done look like?"
          className={inputClass}
        />
        <p className="text-xs text-zinc-500">
          Keep it short. This is the first thing a model reads in your context
          pack.
        </p>
      </div>

      {error && (
        <p id="form-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
        >
          {saving ? "Creating..." : "Create project"}
        </button>
        <Link
          href="/projects"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
