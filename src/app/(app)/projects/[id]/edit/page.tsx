import { Suspense } from "react";
import { EditProject } from "@/components/edit-project";
import { ProjectFormSkeleton } from "@/components/skeleton";

export const metadata = { title: "Edit project | Contextpack" };

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditProject id={id} />;
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProjectFormSkeleton />}>
      <EditContent params={params} />
    </Suspense>
  );
}
