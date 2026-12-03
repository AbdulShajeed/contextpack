import { Suspense } from "react";
import { EditProject } from "@/components/edit-project";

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
    <Suspense
      fallback={
        <div
          aria-busy
          className="h-64 max-w-xl animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
        />
      }
    >
      <EditContent params={params} />
    </Suspense>
  );
}
