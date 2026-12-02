import { ProjectList } from "@/components/project-list";

export const metadata = { title: "Projects | Contextpack" };

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Each project holds a brief, decisions, instructions and notes.
        </p>
      </div>
      <ProjectList />
    </div>
  );
}
