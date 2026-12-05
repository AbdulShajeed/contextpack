/** Pulsing placeholder bar. Decorative — the parent announces loading. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800 ${className}`}
    />
  );
}

function LoadingRegion({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Two project cards, matching the projects list grid. */
export function ProjectListSkeleton() {
  return (
    <LoadingRegion label="Loading projects" className="grid gap-4 sm:grid-cols-2">
      {[0, 1].map((key) => (
        <div
          key={key}
          className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800"
        >
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-4 h-3 w-28" />
        </div>
      ))}
    </LoadingRegion>
  );
}

/** Title, brief and a couple of section blocks on a project page. */
export function ProjectDetailSkeleton() {
  return (
    <LoadingRegion label="Loading project" className="flex flex-col gap-8">
      <div>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-8 w-1/2" />
        <Skeleton className="mt-2 h-3 w-48" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-20 w-full rounded-2xl" />
      <Skeleton className="h-20 w-full rounded-2xl" />
    </LoadingRegion>
  );
}

/** Title and a form-shaped block on the edit page. */
export function ProjectFormSkeleton() {
  return (
    <LoadingRegion
      label="Loading project"
      className="flex max-w-xl flex-col gap-8"
    >
      <div>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-3 h-4 w-72" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
      <Skeleton className="h-10 w-36 rounded-full" />
    </LoadingRegion>
  );
}

/** Title and pack sections on the preview page. */
export function PackPreviewSkeleton() {
  return (
    <LoadingRegion label="Loading context pack" className="flex flex-col gap-8">
      <div>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-3/4" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-40 rounded-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </LoadingRegion>
  );
}

/** A compact list placeholder for notes or decisions. */
export function PanelSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-col gap-3">
      <Skeleton className="h-20 w-full rounded-2xl" />
      <Skeleton className="h-20 w-full rounded-2xl" />
    </LoadingRegion>
  );
}
