import Link from "next/link";
import { ProjectList } from "@/components/project-list";

export const metadata = { title: "Projects | Contextpack" };

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Each project holds a brief, decisions, instructions and notes.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="shrink-0 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
        >
          New project
        </Link>
      </div>
      <ProjectList />
    </div>
  );
}
