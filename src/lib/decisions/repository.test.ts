import { beforeEach, describe, expect, it } from "vitest";
import {
  createStorageRepository,
  type KeyValueStorage,
  type ProjectRepository,
} from "../projects/repository";
import {
  createDecisionsRepository,
  type DecisionsRepository,
} from "./repository";
import { DECISION_MAX_LENGTH } from "./schema";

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
  let decisionId = 0;
  const decisions: DecisionsRepository = createDecisionsRepository(projects, {
    now: () => new Date(Date.UTC(2026, 11, 4, 0, 0, tick++)),
    generateId: () => `decision-${++decisionId}`,
  });
  return { projects, decisions };
}

describe("createDecisionsRepository", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(async () => {
    ctx = setup();
    await ctx.projects.create({ title: "One", brief: "" });
    await ctx.projects.create({ title: "Two", brief: "" });
  });

  it("starts with no decisions", async () => {
    expect(await ctx.decisions.list("project-1")).toEqual([]);
  });

  it("adds a trimmed decision with an id and timestamp", async () => {
    const decision = await ctx.decisions.add("project-1", "  Use zod  ");

    expect(decision).toEqual({
      id: "decision-1",
      text: "Use zod",
      createdAt: "2026-12-04T00:00:00.000Z",
    });
    expect(await ctx.decisions.list("project-1")).toEqual([decision]);
  });

  it("lists the newest decision first but stores them oldest first", async () => {
    await ctx.decisions.add("project-1", "first");
    await ctx.decisions.add("project-1", "second");

    const listed = (await ctx.decisions.list("project-1")).map((d) => d.text);
    expect(listed).toEqual(["second", "first"]);
    const stored = (await ctx.projects.get("project-1"))?.decisions.map(
      (d) => d.text,
    );
    expect(stored).toEqual(["first", "second"]);
  });

  it("keeps decisions separate per project", async () => {
    await ctx.decisions.add("project-1", "for one");
    await ctx.decisions.add("project-2", "for two");

    expect((await ctx.decisions.list("project-1")).map((d) => d.text)).toEqual([
      "for one",
    ]);
    expect((await ctx.decisions.list("project-2")).map((d) => d.text)).toEqual([
      "for two",
    ]);
  });

  it("rejects empty and over-long decisions without saving", async () => {
    await expect(ctx.decisions.add("project-1", "  ")).rejects.toThrow();
    await expect(
      ctx.decisions.add("project-1", "a".repeat(DECISION_MAX_LENGTH + 1)),
    ).rejects.toThrow();
    expect(await ctx.decisions.list("project-1")).toEqual([]);
  });

  it("updates the text and keeps the id, date and position", async () => {
    await ctx.decisions.add("project-1", "first");
    const second = await ctx.decisions.add("project-1", "second");

    const updated = await ctx.decisions.update(
      "project-1",
      "decision-1",
      "  first, revised ",
    );

    expect(updated).toEqual({
      id: "decision-1",
      text: "first, revised",
      createdAt: "2026-12-04T00:00:00.000Z",
    });
    expect(await ctx.decisions.list("project-1")).toEqual([second, updated]);
  });

  it("rejects an invalid update and leaves the decision as it was", async () => {
    const decision = await ctx.decisions.add("project-1", "keep me");

    await expect(
      ctx.decisions.update("project-1", decision.id, "   "),
    ).rejects.toThrow();
    expect(await ctx.decisions.list("project-1")).toEqual([decision]);
  });

  it("throws when updating a decision that does not exist", async () => {
    await expect(
      ctx.decisions.update("project-1", "missing", "text"),
    ).rejects.toThrow("Decision not found");
  });

  it("removes only the chosen decision and ignores unknown ids", async () => {
    const keep = await ctx.decisions.add("project-1", "keep");
    const drop = await ctx.decisions.add("project-1", "drop");

    await ctx.decisions.remove("project-1", drop.id);
    await ctx.decisions.remove("project-1", "missing");

    expect(await ctx.decisions.list("project-1")).toEqual([keep]);
  });

  it("throws for a project that does not exist", async () => {
    await expect(ctx.decisions.list("nope")).rejects.toThrow("Project not found");
    await expect(ctx.decisions.add("nope", "x")).rejects.toThrow(
      "Project not found",
    );
    await expect(ctx.decisions.update("nope", "d", "x")).rejects.toThrow(
      "Project not found",
    );
    await expect(ctx.decisions.remove("nope", "d")).rejects.toThrow(
      "Project not found",
    );
  });

  it("does not change notes, title or brief when decisions change", async () => {
    await ctx.decisions.add("project-1", "a decision");
    const project = await ctx.projects.get("project-1");

    expect(project?.title).toBe("One");
    expect(project?.brief).toBe("");
    expect(project?.notes).toEqual([]);
  });
});
