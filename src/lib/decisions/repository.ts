import type { ProjectRepository } from "@/lib/projects/repository";
import type { Decision } from "@/lib/projects/types";
import { decisionTextSchema } from "./schema";

/** Decisions belong to a project, so every call is scoped by project id. */
export interface DecisionsRepository {
  /** Decisions for a project, newest first. */
  list(projectId: string): Promise<Decision[]>;
  add(projectId: string, text: string): Promise<Decision>;
  /** Changes the text of a decision. Throws if the decision does not exist. */
  update(projectId: string, decisionId: string, text: string): Promise<Decision>;
  remove(projectId: string, decisionId: string): Promise<void>;
}

export type DecisionsRepositoryOptions = {
  now?: () => Date;
  generateId?: () => string;
};

/**
 * Stores decisions inside their project through the ProjectRepository, so they
 * follow whatever storage the projects use and are removed with their project.
 */
export function createDecisionsRepository(
  projects: ProjectRepository,
  options: DecisionsRepositoryOptions = {},
): DecisionsRepository {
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
      return [...project.decisions].reverse();
    },

    async add(projectId, text) {
      const { text: validated } = decisionTextSchema.parse({ text });
      const project = await requireProject(projectId);
      const decision: Decision = {
        id: generateId(),
        text: validated,
        createdAt: now().toISOString(),
      };
      await projects.update(projectId, {
        decisions: [...project.decisions, decision],
      });
      return decision;
    },

    async update(projectId, decisionId, text) {
      const { text: validated } = decisionTextSchema.parse({ text });
      const project = await requireProject(projectId);
      const existing = project.decisions.find((d) => d.id === decisionId);
      if (!existing) throw new Error(`Decision not found: ${decisionId}`);
      const updated: Decision = { ...existing, text: validated };
      await projects.update(projectId, {
        decisions: project.decisions.map((d) =>
          d.id === decisionId ? updated : d,
        ),
      });
      return updated;
    },

    async remove(projectId, decisionId) {
      const project = await requireProject(projectId);
      await projects.update(projectId, {
        decisions: project.decisions.filter((d) => d.id !== decisionId),
      });
    },
  };
}
