import { beforeEach, describe, expect, it } from "vitest";
import {
  createStorageRepository,
  type KeyValueStorage,
  type ProjectRepository,
} from "../projects/repository";
import { createNotesRepository, type NotesRepository } from "./repository";
import { NOTE_MAX_LENGTH } from "./schema";

function setup() {
  const data = new Map<string, string>();
  const storage: KeyValueStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
  let projectId = 0;
  const projects: ProjectRepository = createStorageRepository(storage, {
    generateId: () => `project-${++projectId}`,
  });
  let tick = 0;
  let noteId = 0;
  const notes: NotesRepository = createNotesRepository(projects, {
    now: () => new Date(Date.UTC(2026, 11, 3, 0, 0, tick++)),
    generateId: () => `note-${++noteId}`,
  });
  return { projects, notes };
}

describe("createNotesRepository", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(async () => {
    ctx = setup();
    await ctx.projects.create({ title: "One", brief: "" });
    await ctx.projects.create({ title: "Two", brief: "" });
  });

  it("starts with no notes", async () => {
    expect(await ctx.notes.list("project-1")).toEqual([]);
  });

  it("adds a trimmed note with an id and timestamp", async () => {
    const note = await ctx.notes.add("project-1", "  Decide on auth  ");

    expect(note).toEqual({
      id: "note-1",
      text: "Decide on auth",
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    expect(await ctx.notes.list("project-1")).toEqual([note]);
  });

  it("lists the newest note first", async () => {
    await ctx.notes.add("project-1", "first");
    await ctx.notes.add("project-1", "second");
    await ctx.notes.add("project-1", "third");

    const texts = (await ctx.notes.list("project-1")).map((n) => n.text);
    expect(texts).toEqual(["third", "second", "first"]);
  });

  it("keeps notes separate per project", async () => {
    await ctx.notes.add("project-1", "for one");
    await ctx.notes.add("project-2", "for two");

    expect((await ctx.notes.list("project-1")).map((n) => n.text)).toEqual([
      "for one",
    ]);
    expect((await ctx.notes.list("project-2")).map((n) => n.text)).toEqual([
      "for two",
    ]);
  });

  it("stores notes on the project itself", async () => {
    await ctx.notes.add("project-1", "saved with the project");

    const project = await ctx.projects.get("project-1");
    expect(project?.notes.map((n) => n.text)).toEqual(["saved with the project"]);
  });

  it("rejects empty and over-long notes without saving", async () => {
    await expect(ctx.notes.add("project-1", "   ")).rejects.toThrow();
    await expect(
      ctx.notes.add("project-1", "a".repeat(NOTE_MAX_LENGTH + 1)),
    ).rejects.toThrow();
    expect(await ctx.notes.list("project-1")).toEqual([]);
  });

  it("removes only the chosen note", async () => {
    const keep = await ctx.notes.add("project-1", "keep");
    const drop = await ctx.notes.add("project-1", "drop");
    await ctx.notes.remove("project-1", drop.id);

    expect(await ctx.notes.list("project-1")).toEqual([keep]);
  });

  it("ignores removing a note that does not exist", async () => {
    const note = await ctx.notes.add("project-1", "stay");
    await ctx.notes.remove("project-1", "missing");

    expect(await ctx.notes.list("project-1")).toEqual([note]);
  });

  it("throws for a project that does not exist", async () => {
    await expect(ctx.notes.list("nope")).rejects.toThrow("Project not found");
    await expect(ctx.notes.add("nope", "x")).rejects.toThrow("Project not found");
    await expect(ctx.notes.remove("nope", "n")).rejects.toThrow(
      "Project not found",
    );
  });

  it("does not change the project's title or brief when notes change", async () => {
    await ctx.notes.add("project-1", "a note");
    const project = await ctx.projects.get("project-1");

    expect(project).toMatchObject({ title: "One", brief: "" });
  });
});
