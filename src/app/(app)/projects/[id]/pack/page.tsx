import { Suspense } from "react";
import { PackPreview } from "@/components/pack-preview";

export const metadata = { title: "Context pack | Contextpack" };

async function PackContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PackPreview id={id} />;
}

export default function PackPage({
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
      <PackContent params={params} />
    </Suspense>
  );
}
