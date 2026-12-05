"use client";

import { ProjectForm } from "@/components/project-form";
import { ProjectNotFound } from "@/components/project-not-found";
import { ProjectFormSkeleton } from "@/components/skeleton";
import { useProject } from "@/lib/projects/use-project";

export function EditProject({ id }: { id: string }) {
  const state = useProject(id);

  if (state.status === "loading") {
    return <ProjectFormSkeleton />;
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
