"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Catches unexpected errors in any route and offers a way back without
 * wiping the projects stored in this browser.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center px-6 py-5">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Context<span className="text-indigo-500">pack</span>
        </Link>
      </header>
      <main id="main-content" className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-sm font-medium text-indigo-500">Something went wrong</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          This page could not be loaded
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          An unexpected error occurred. You can try again, or go back to your
          projects. Data stored in this browser is unchanged.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Try again
          </button>
          <Link
            href="/projects"
            className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Back to projects
          </Link>
        </div>
      </main>
    </div>
  );
}
