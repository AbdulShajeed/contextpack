import type { NewProject, Project, ProjectPatch } from "./types";

/**
 * Storage-agnostic access to projects. The app only talks to this interface,
 * so the browser storage below can later be swapped for SQLite or an API
 * without touching any UI code.
 */
export interface ProjectRepository {
  list(): Promise<Project[]>;
  get(id: string): Promise<Project | null>;
  create(input: NewProject): Promise<Project>;
  update(id: string, patch: ProjectPatch): Promise<Project>;
  remove(id: string): Promise<void>;
}

/** Minimal slice of the Web Storage API, so it can be faked in tests. */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

export type RepositoryOptions = {
  now?: () => Date;
  generateId?: () => string;
};

export const STORAGE_KEY = "contextpack:projects:v1";

function isProjectArray(value: unknown): value is Project[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Project).id === "string" &&
        typeof (item as Project).title === "string",
    )
  );
}

/**
 * Persists projects as a single JSON document in a key-value store
 * (localStorage in the browser). Corrupt data is treated as empty rather than
 * crashing the app.
 */
export function createStorageRepository(
  storage: KeyValueStorage,
  options: RepositoryOptions = {},
): ProjectRepository {
  const now = options.now ?? (() => new Date());
  const generateId = options.generateId ?? (() => crypto.randomUUID());

  function read(): Project[] {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return isProjectArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function write(projects: Project[]): void {
    storage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }

  return {
    async list() {
      return read().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async get(id) {
      return read().find((project) => project.id === id) ?? null;
    },

    async create(input) {
      const timestamp = now().toISOString();
      const project: Project = {
        id: generateId(),
        title: input.title,
        brief: input.brief,
        instructions: "",
        decisions: [],
        notes: [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      write([...read(), project]);
      return project;
    },

    async update(id, patch) {
      const projects = read();
      const index = projects.findIndex((project) => project.id === id);
      if (index === -1) throw new Error(`Project not found: ${id}`);
      const updated: Project = {
        ...projects[index],
        ...patch,
        updatedAt: now().toISOString(),
      };
      projects[index] = updated;
      write(projects);
      return updated;
    },

    async remove(id) {
      write(read().filter((project) => project.id !== id));
    },
  };
}

/** Repository backed by the browser's localStorage. Client-side only. */
export function createLocalRepository(
  options?: RepositoryOptions,
): ProjectRepository {
  return createStorageRepository(window.localStorage, options);
}
