"use client";

/** Saves the given Markdown as a .md file through a temporary download link. */
export function DownloadPackButton({
  markdown,
  filename,
}: {
  markdown: string;
  filename: string;
}) {
  function handleDownload() {
    const url = URL.createObjectURL(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
    >
      Download .md
    </button>
  );
}
