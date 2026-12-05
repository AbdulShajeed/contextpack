import { beforeEach, describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  createStorageRepository,
  type KeyValueStorage,
  type ProjectRepository,
} from "../projects/repository";
import { restoreBackup } from "./restore";
import {
  BACKUP_ERRORS,
  parseBackupJson,
  type BackupFile,
} from "./schema";
import { sampleBackup, sampleProject } from "./fixtures";

function createFakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: KeyValueStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
  return { storage, data };
}

describe("restoreBackup", () => {
  let repo: ProjectRepository;
  let data: Map<string, string>;

  beforeEach(() => {
    const fake = createFakeStorage();
    data = fake.data;
    repo = createStorageRepository(fake.storage, {
      generateId: () => "existing",
    });
  });

  it("writes the backup projects into empty storage", async () => {
    await restoreBackup(repo, sampleBackup() as BackupFile);

    expect(await repo.list()).toEqual([sampleProject]);
    expect(data.has(STORAGE_KEY)).toBe(true);
  });

  it("replaces projects that were already stored", async () => {
    await repo.create({ title: "Old project", brief: "" });
    await restoreBackup(repo, sampleBackup() as BackupFile);

    const titles = (await repo.list()).map((project) => project.title);
    expect(titles).toEqual(["Contextpack"]);
  });

  it("does not change storage when the file fails validation", async () => {
    const existing = await repo.create({ title: "Keep me", brief: "" });
    const result = parseBackupJson(
      JSON.stringify(sampleBackup({ projects: [{ ...sampleProject, id: "" }] })),
    );

    expect(result).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidProjects,
    });
    expect(await repo.get(existing.id)).toEqual(existing);
  });

  it("leaves storage unchanged when replaceAll is given a damaged project", async () => {
    const existing = await repo.create({ title: "Keep me", brief: "" });

    await expect(
      repo.replaceAll([{ ...sampleProject, id: "" }]),
    ).rejects.toThrow();
    expect(await repo.get(existing.id)).toEqual(existing);
  });
});
