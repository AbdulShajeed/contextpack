import type { ProjectRepository } from "@/lib/projects/repository";
import type { Note } from "@/lib/projects/types";
import { newNoteSchema } from "./schema";

/** Notes belong to a project, so every call is scoped by project id. */
export interface NotesRepository {
  /** Notes for a project, newest first. */
  list(projectId: string): Promise<Note[]>;
  add(projectId: string, text: string): Promise<Note>;
  remove(projectId: string, noteId: string): Promise<void>;
}

export type NotesRepositoryOptions = {
  now?: () => Date;
  generateId?: () => string;
};

/**
 * Stores notes inside their project through the ProjectRepository, so notes
 * follow whatever storage the projects use and are removed with their project.
 */
export function createNotesRepository(
  projects: ProjectRepository,
  options: NotesRepositoryOptions = {},
): NotesRepository {
  const now = options.now ?? (() => new Date());
  const generateId = options.generateId ?? (() => crypto.randomUUID());

  async function requireProject(projectId: string) {
    const project = await projects.get(projectId);
    if (!project) throw new Error(`Project not found: ${projectId}`);
    return project;
  }

  return {
    async list(projectId) {
      const project = await requireProject(projectId);
      return [...project.notes].reverse();
    },

    async add(projectId, text) {
      const { text: validated } = newNoteSchema.parse({ text });
      const project = await requireProject(projectId);
      const note: Note = {
        id: generateId(),
        text: validated,
        createdAt: now().toISOString(),
      };
      await projects.update(projectId, { notes: [...project.notes, note] });
      return note;
    },

    async remove(projectId, noteId) {
      const project = await requireProject(projectId);
      await projects.update(projectId, {
        notes: project.notes.filter((note) => note.id !== noteId),
      });
    },
  };
}
