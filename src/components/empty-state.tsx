/**
 * A dashed, centred panel used when a list has nothing in it yet.
 * Pass titleAs="h3" when the panel already sits under a section heading.
 */
export function EmptyState({
  icon,
  title,
  titleAs: Title = "h2",
  children,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  titleAs?: "h2" | "h3";
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      {icon ? (
        <div
          aria-hidden
          className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500"
        >
          {icon}
        </div>
      ) : null}
      <Title className={`${icon ? "mt-4" : ""} text-base font-semibold`}>
        {title}
      </Title>
      <div className="mt-2 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {children}
      </div>
      {action}
    </div>
  );
}

export function ProjectsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </svg>
  );
}

export function NotesIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 3h8l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M15 3v4h4" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

export function DecisionsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12.5 9.5 17 19 7" />
    </svg>
  );
}
