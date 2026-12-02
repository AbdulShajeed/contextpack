import { ProjectForm } from "@/components/project-form";

export const metadata = { title: "New project | Contextpack" };

export default function NewProjectPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New project</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Start with a title and a short brief. You can add instructions,
          decisions and notes later.
        </p>
      </div>
      <ProjectForm />
    </div>
  );
}
