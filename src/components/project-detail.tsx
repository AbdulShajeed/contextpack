"use client";

import Link from "next/link";
import { formatDateTime } from "@/lib/format-date";
import { useProject } from "@/lib/projects/use-project";

function NotFound() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
      <h1 className="text-lg font-semibold">Project not found</h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        It may have been deleted, or it was saved in a different browser.
        Projects are stored locally for now.
      </p>
      <Link
        href="/projects"
        className="mt-6 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
      >
        Back to projects
      </Link>
    </div>
  );
}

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

  if (state.status === "not-found") return <NotFound />;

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
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          {project.title}
        </h1>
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
    </div>
  );
}
