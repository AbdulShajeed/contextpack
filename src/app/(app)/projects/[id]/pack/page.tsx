import { Suspense } from "react";
import { PackPreview } from "@/components/pack-preview";
import { PackPreviewSkeleton } from "@/components/skeleton";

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
    <Suspense fallback={<PackPreviewSkeleton />}>
      <PackContent params={params} />
    </Suspense>
  );
}
