import { Suspense } from "react";
import { ProjectDetail } from "@/components/project-detail";
import { ProjectDetailSkeleton } from "@/components/skeleton";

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
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}
