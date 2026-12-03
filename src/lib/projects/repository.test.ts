import { beforeEach, describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  createStorageRepository,
  type KeyValueStorage,
  type ProjectRepository,
} from "./repository";
import { BRIEF_MAX_LENGTH, INSTRUCTIONS_MAX_LENGTH } from "./schema";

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

function setup() {
  const { storage, data } = createFakeStorage();
  let tick = 0;
  let nextId = 0;
  const repo: ProjectRepository = createStorageRepository(storage, {
    now: () => new Date(Date.UTC(2026, 11, 2, 0, 0, tick++)),
    generateId: () => `id-${++nextId}`,
  });
  return { repo, data };
}

describe("createStorageRepository", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(() => {
    ctx = setup();
  });

  it("starts empty", async () => {
    expect(await ctx.repo.list()).toEqual([]);
    expect(await ctx.repo.get("missing")).toBeNull();
  });

  it("creates a project with defaults and persists it", async () => {
    const project = await ctx.repo.create({ title: " Alpha ", brief: "Brief" });

    expect(project).toMatchObject({
      id: "id-1",
      title: "Alpha",
      brief: "Brief",
      instructions: "",
      decisions: [],
      notes: [],
    });
    expect(project.createdAt).toBe(project.updatedAt);
    expect(await ctx.repo.get("id-1")).toEqual(project);
    expect(ctx.data.has(STORAGE_KEY)).toBe(true);
  });

  it("rejects invalid input without saving", async () => {
    await expect(ctx.repo.create({ title: "  ", brief: "" })).rejects.toThrow();
    expect(await ctx.repo.list()).toEqual([]);
  });

  it("lists the most recently updated project first", async () => {
    await ctx.repo.create({ title: "First", brief: "" });
    await ctx.repo.create({ title: "Second", brief: "" });
    await ctx.repo.update("id-1", { instructions: "Be concise." });

    const titles = (await ctx.repo.list()).map((project) => project.title);
    expect(titles).toEqual(["First", "Second"]);
  });

  it("updates fields and bumps updatedAt", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "" });
    const updated = await ctx.repo.update(created.id, { brief: "New brief" });

    expect(updated.brief).toBe("New brief");
    expect(updated.title).toBe("A");
    expect(updated.updatedAt > created.updatedAt).toBe(true);
  });

  it("trims edited text and keeps the fields that were not changed", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "Keep me" });
    const updated = await ctx.repo.update(created.id, { title: "  Renamed  " });

    expect(updated.title).toBe("Renamed");
    expect(updated.brief).toBe("Keep me");
    expect(await ctx.repo.get(created.id)).toEqual(updated);
  });

  it("ignores fields that are explicitly undefined", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "Keep me" });
    const updated = await ctx.repo.update(created.id, {
      title: "B",
      brief: undefined,
    });

    expect(updated.brief).toBe("Keep me");
  });

  it("rejects an invalid edit and leaves the stored project unchanged", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "Brief" });

    await expect(ctx.repo.update(created.id, { title: "   " })).rejects.toThrow();
    await expect(
      ctx.repo.update(created.id, { brief: "x".repeat(BRIEF_MAX_LENGTH + 1) }),
    ).rejects.toThrow();
    expect(await ctx.repo.get(created.id)).toEqual(created);
  });

  it("saves instructions as written, including line breaks", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "" });
    const instructions = "Answer in plain English.\n- No jargon\n- Short replies";
    const updated = await ctx.repo.update(created.id, { instructions });

    expect(updated.instructions).toBe(instructions);
    expect((await ctx.repo.get(created.id))?.instructions).toBe(instructions);
  });

  it("rejects instructions over the maximum length", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "" });

    await expect(
      ctx.repo.update(created.id, {
        instructions: "x".repeat(INSTRUCTIONS_MAX_LENGTH + 1),
      }),
    ).rejects.toThrow();
    await expect(
      ctx.repo.update(created.id, {
        instructions: "x".repeat(INSTRUCTIONS_MAX_LENGTH),
      }),
    ).resolves.toBeDefined();
  });

  it("only changes the project being edited", async () => {
    await ctx.repo.create({ title: "A", brief: "" });
    await ctx.repo.create({ title: "B", brief: "" });
    await ctx.repo.update("id-2", { title: "B2" });

    expect((await ctx.repo.get("id-1"))?.title).toBe("A");
    expect((await ctx.repo.get("id-2"))?.title).toBe("B2");
  });

  it("throws when updating a project that does not exist", async () => {
    await expect(ctx.repo.update("nope", { title: "x" })).rejects.toThrow(
      "Project not found",
    );
  });

  it("removes a project", async () => {
    await ctx.repo.create({ title: "A", brief: "" });
    await ctx.repo.create({ title: "B", brief: "" });
    await ctx.repo.remove("id-1");

    expect((await ctx.repo.list()).map((p) => p.id)).toEqual(["id-2"]);
  });

  it("persists a removal so it survives reloading from storage", async () => {
    const { storage } = createFakeStorage();
    const first = createStorageRepository(storage, { generateId: () => "a" });
    await first.create({ title: "A", brief: "" });
    await first.remove("a");

    const reloaded = createStorageRepository(storage);
    expect(await reloaded.list()).toEqual([]);
    expect(await reloaded.get("a")).toBeNull();
  });

  it("leaves the other projects untouched when removing one", async () => {
    const keep = await ctx.repo.create({ title: "Keep", brief: "Brief" });
    await ctx.repo.create({ title: "Drop", brief: "" });
    await ctx.repo.remove("id-2");

    expect(await ctx.repo.list()).toEqual([keep]);
  });

  it("removes a project together with its notes and instructions", async () => {
    await ctx.repo.create({ title: "A", brief: "" });
    await ctx.repo.update("id-1", {
      instructions: "Be brief.",
      notes: [{ id: "n1", text: "Remember this", createdAt: "2026-12-03T00:00:00.000Z" }],
    });
    await ctx.repo.remove("id-1");

    expect(await ctx.repo.get("id-1")).toBeNull();
    expect(await ctx.repo.list()).toEqual([]);
  });

  it("does nothing when removing a project that does not exist", async () => {
    const created = await ctx.repo.create({ title: "A", brief: "" });
    await expect(ctx.repo.remove("missing")).resolves.toBeUndefined();

    expect(await ctx.repo.list()).toEqual([created]);
  });

  it("can remove every project, leaving an empty list", async () => {
    await ctx.repo.create({ title: "A", brief: "" });
    await ctx.repo.create({ title: "B", brief: "" });
    await ctx.repo.remove("id-1");
    await ctx.repo.remove("id-2");

    expect(await ctx.repo.list()).toEqual([]);
  });

  it("treats corrupt or invalid stored data as empty", async () => {
    const { storage } = createFakeStorage({ [STORAGE_KEY]: "{not json" });
    expect(await createStorageRepository(storage).list()).toEqual([]);

    const wrongShape = createFakeStorage({ [STORAGE_KEY]: '[{"id":1}]' });
    expect(await createStorageRepository(wrongShape.storage).list()).toEqual([]);
  });
});
