"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CopyPackButton } from "@/components/copy-pack-button";
import { DownloadPackButton } from "@/components/download-pack-button";
import { ProjectNotFound } from "@/components/project-not-found";
import { packFilename } from "@/lib/pack/filename";
import { generatePack } from "@/lib/pack/generate";
import { packToMarkdown } from "@/lib/pack/markdown";
import { useProject } from "@/lib/projects/use-project";

function PackSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="text-sm font-medium">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function PackPreview({ id }: { id: string }) {
  const state = useProject(id);
  const project = state.status === "ready" ? state.project : null;
  const pack = useMemo(() => (project ? generatePack(project) : null), [project]);
  const markdown = useMemo(() => (pack ? packToMarkdown(pack) : null), [pack]);

  if (state.status === "loading") {
    return (
      <div aria-busy className="flex flex-col gap-4">
        <div className="h-8 w-1/2 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-40 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    );
  }

  if (state.status === "not-found" || !pack || markdown === null) return <ProjectNotFound />;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          href={`/projects/${id}`}
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          &larr; Back to {pack.title}
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          Context pack
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Built from the brief, instructions, decisions and open questions of{" "}
          {pack.title}. Paste it at the start of a chat with any AI model.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyPackButton text={markdown} />
        <DownloadPackButton
          markdown={markdown}
          filename={packFilename(pack.title)}
        />
      </div>

      <PackSection id="prompt-heading" title="System prompt">
        <pre className="whitespace-pre-wrap break-words rounded-2xl border border-zinc-200 bg-white p-5 font-mono text-sm leading-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          {pack.systemPrompt}
        </pre>
      </PackSection>

      <PackSection id="facts-heading" title="Key facts">
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6">
          {pack.keyFacts.map((fact, index) => (
            <li key={`${index}-${fact}`}>{fact}</li>
          ))}
        </ul>
      </PackSection>

      <PackSection id="questions-heading" title="Open questions">
        {pack.openQuestions.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            None yet. Start a note with <code>Q:</code> or <code>?</code> to add
            one.
          </p>
        ) : (
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6">
            {pack.openQuestions.map((question, index) => (
              <li key={`${index}-${question}`}>{question}</li>
            ))}
          </ul>
        )}
      </PackSection>
    </div>
  );
}
