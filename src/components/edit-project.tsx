"use client";

import { ProjectForm } from "@/components/project-form";
import { ProjectNotFound } from "@/components/project-not-found";
import { useProject } from "@/lib/projects/use-project";

export function EditProject({ id }: { id: string }) {
  const state = useProject(id);

  if (state.status === "loading") {
    return (
      <div
        aria-busy
        className="h-64 max-w-xl animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
      />
    );
  }

  if (state.status === "not-found") return <ProjectNotFound />;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit project</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Update the title and brief for {state.project.title}.
        </p>
      </div>
      <ProjectForm project={state.project} />
    </div>
  );
}
