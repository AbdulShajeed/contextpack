"use client";

import Link from "next/link";
import { formatDateTime } from "@/lib/format-date";
import { DecisionsPanel } from "@/components/decisions-panel";
import { DeleteProjectButton } from "@/components/delete-project-button";
import { InstructionsEditor } from "@/components/instructions-editor";
import { NotesPanel } from "@/components/notes-panel";
import { ProjectNotFound } from "@/components/project-not-found";
import { useProject } from "@/lib/projects/use-project";

export function ProjectDetail({ id }: { id: string }) {
  const state = useProject(id);

  if (state.status === "loading") {
    return (
      <div aria-busy className="flex flex-col gap-4">
        <div className="h-8 w-1/2 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-24 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    );
  }

  if (state.status === "not-found") return <ProjectNotFound />;

  const { project } = state;
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          href="/projects"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          &larr; All projects
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">
            {project.title}
          </h1>
          <div className="flex shrink-0 gap-2">
            <Link
              href={`/projects/${project.id}/pack`}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Context pack
            </Link>
            <Link
              href={`/projects/${project.id}/edit`}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Edit
            </Link>
          </div>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Created {formatDateTime(project.createdAt)} &middot; Updated{" "}
          {formatDateTime(project.updatedAt)}
        </p>
      </div>

      <section aria-labelledby="brief-heading" className="flex flex-col gap-2">
        <h2 id="brief-heading" className="text-sm font-medium">
          Brief
        </h2>
        <p className="whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-white p-5 text-sm leading-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          {project.brief || "No brief yet."}
        </p>
      </section>

      <InstructionsEditor
        projectId={project.id}
        initialValue={project.instructions}
      />

      <DecisionsPanel projectId={project.id} />

      <NotesPanel projectId={project.id} />

      <section aria-labelledby="danger-heading" className="flex flex-col gap-3">
        <h2 id="danger-heading" className="text-sm font-medium">
          Danger zone
        </h2>
        <div>
          <DeleteProjectButton id={project.id} title={project.title} />
        </div>
      </section>
    </div>
  );
}
