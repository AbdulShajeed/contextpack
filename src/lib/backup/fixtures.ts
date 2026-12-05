import type { Project } from "../projects/types";
import { BACKUP_FORMAT, BACKUP_VERSION } from "./schema";

export const sampleProject: Project = {
  id: "p1",
  title: "Contextpack",
  brief: "Keep context in one place.",
  instructions: "Be concise.",
  decisions: [
    {
      id: "d1",
      text: "Use localStorage",
      createdAt: "2026-12-04T00:00:00.000Z",
    },
  ],
  notes: [
    {
      id: "n1",
      text: "Q: Where should we deploy?",
      createdAt: "2026-12-04T01:00:00.000Z",
    },
  ],
  createdAt: "2026-12-02T00:00:00.000Z",
  updatedAt: "2026-12-04T01:00:00.000Z",
};

export function sampleBackup(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: "2026-12-05T05:19:00.000Z",
    projects: [sampleProject],
    ...overrides,
  };
}
