import Link from "next/link";

export function ProjectNotFound() {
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
