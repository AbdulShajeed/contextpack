"use client";

import Link from "next/link";
import { useProjects } from "@/lib/projects/use-projects";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
      <div
        aria-hidden
        className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-xl text-indigo-500"
      >
        +
      </div>
      <h2 className="mt-4 text-lg font-semibold">No projects yet</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        A project holds the brief, decisions, instructions and notes you want
        any AI model to know. Your projects will show up here.
      </p>
      <Link
        href="/projects/new"
        className="mt-6 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
      >
        Create your first project
      </Link>
    </div>
  );
}

export function ProjectList() {
  const state = useProjects();

  if (state.status === "loading") {
    return (
      <div aria-busy className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((key) => (
          <div
            key={key}
            className="h-28 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
          />
        ))}
      </div>
    );
  }

  if (state.projects.length === 0) return <EmptyState />;

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {state.projects.map((project) => (
        <li
          key={project.id}
          className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <h2 className="font-semibold">
            <Link
              href={`/projects/${project.id}`}
              className="transition-colors hover:text-indigo-500"
            >
              {project.title}
            </Link>
          </h2>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {project.brief || "No brief yet."}
          </p>
          <p className="mt-4 text-xs text-zinc-500">
            Updated {dateFormat.format(new Date(project.updatedAt))}
          </p>
        </li>
      ))}
    </ul>
  );
}
