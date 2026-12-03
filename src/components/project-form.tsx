"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createLocalRepository } from "@/lib/projects/repository";
import type { Project } from "@/lib/projects/types";
import { parseNewProject, type NewProjectErrors } from "@/lib/projects/schema";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900";

const errorClass = "text-sm text-red-600 dark:text-red-400";

type ProjectFormProps = {
  /** When set, the form edits this project instead of creating a new one. */
  project?: Project;
};

export function ProjectForm({ project }: ProjectFormProps) {
  const editing = Boolean(project);
  const router = useRouter();
  const [errors, setErrors] = useState<NewProjectErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = parseNewProject({
      title: data.get("title"),
      brief: data.get("brief"),
    });

    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSaveError(null);
    setSaving(true);
    try {
      const repository = createLocalRepository();
      if (project) {
        await repository.update(project.id, result.data);
        router.push(`/projects/${project.id}`);
      } else {
        await repository.create(result.data);
        router.push("/projects");
      }
    } catch {
      setSaveError(
        "Could not save the project. Check that browser storage is available.",
      );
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
          defaultValue={project?.title}
          placeholder="e.g. Pricing page redesign"
          autoComplete="off"
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? "title-error" : undefined}
          className={inputClass}
        />
        {errors.title && (
          <p id="title-error" role="alert" className={errorClass}>
            {errors.title}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="brief" className="text-sm font-medium">
          Brief
        </label>
        <textarea
          id="brief"
          name="brief"
          rows={6}
          defaultValue={project?.brief}
          placeholder="What is this project, who is it for and what does done look like?"
          aria-invalid={errors.brief ? true : undefined}
          aria-describedby={errors.brief ? "brief-error" : undefined}
          className={inputClass}
        />
        {errors.brief && (
          <p id="brief-error" role="alert" className={errorClass}>
            {errors.brief}
          </p>
        )}
        <p className="text-xs text-zinc-500">
          Keep it short. This is the first thing a model reads in your context
          pack.
        </p>
      </div>

      {saveError && (
        <p role="alert" className={errorClass}>
          {saveError}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
        >
          {saving
            ? editing
              ? "Saving..."
              : "Creating..."
            : editing
              ? "Save changes"
              : "Create project"}
        </button>
        <Link
          href={project ? `/projects/${project.id}` : "/projects"}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
