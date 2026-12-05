"use client";

import Link from "next/link";
import {
  EmptyState,
  ProjectsIcon,
} from "@/components/empty-state";
import { useProjects } from "@/lib/projects/use-projects";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function ProjectsEmptyState() {
  return (
    <EmptyState
      icon={<ProjectsIcon />}
      title="No projects yet"
      action={
        <Link
          href="/projects/new"
          className="mt-6 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
        >
          Create your first project
        </Link>
      }
    >
      <p>
        A project holds the brief, decisions, instructions and notes you want
        any AI model to know.
      </p>
      <ol className="mt-4 space-y-1 text-left">
        <li>1. Write a short brief for the work.</li>
        <li>2. Add standing instructions and decisions.</li>
        <li>3. Export a context pack and paste it into any model.</li>
      </ol>
    </EmptyState>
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

  if (state.projects.length === 0) return <ProjectsEmptyState />;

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
