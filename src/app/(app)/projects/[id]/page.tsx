import { Suspense } from "react";
import { ProjectDetail } from "@/components/project-detail";

export const metadata = { title: "Project | Contextpack" };

async function ProjectContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectDetail id={id} />;
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          aria-busy
          className="h-24 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
        />
      }
    >
      <ProjectContent params={params} />
    </Suspense>
  );
}
