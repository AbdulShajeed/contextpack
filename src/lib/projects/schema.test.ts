import { describe, expect, it } from "vitest";
import {
  BRIEF_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  parseNewProject,
  projectSchema,
} from "./schema";

describe("parseNewProject", () => {
  it("accepts a valid title and brief and trims whitespace", () => {
    const result = parseNewProject({
      title: "  Pricing redesign  ",
      brief: "\nShip a new pricing page.\n",
    });
    expect(result).toEqual({
      success: true,
      data: { title: "Pricing redesign", brief: "Ship a new pricing page." },
    });
  });

  it("allows an empty brief", () => {
    const result = parseNewProject({ title: "Idea", brief: "" });
    expect(result.success).toBe(true);
  });

  it("rejects a blank title", () => {
    const result = parseNewProject({ title: "   ", brief: "x" });
    expect(result).toEqual({
      success: false,
      errors: { title: "Give your project a title." },
    });
  });

  it("rejects a title that is too long", () => {
    const result = parseNewProject({
      title: "a".repeat(TITLE_MAX_LENGTH + 1),
      brief: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.title).toBeDefined();
  });

  it("rejects a brief that is too long", () => {
    const result = parseNewProject({
      title: "ok",
      brief: "a".repeat(BRIEF_MAX_LENGTH + 1),
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.brief).toBeDefined();
  });

  it("reports an error for each invalid field", () => {
    const result = parseNewProject({ title: "", brief: "a".repeat(5000) });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.errors).sort()).toEqual(["brief", "title"]);
    }
  });

  it("rejects missing fields", () => {
    expect(parseNewProject({}).success).toBe(false);
    expect(parseNewProject(null).success).toBe(false);
  });
});

describe("projectSchema", () => {
  const valid = {
    id: "p1",
    title: "Title",
    brief: "Brief",
    instructions: "",
    decisions: [{ id: "d1", text: "Use Postgres", createdAt: "2026-12-02T00:00:00.000Z" }],
    notes: [],
    createdAt: "2026-12-02T00:00:00.000Z",
    updatedAt: "2026-12-02T00:00:00.000Z",
  };

  it("accepts a well-formed stored project", () => {
    expect(projectSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a project with malformed decisions", () => {
    const broken = { ...valid, decisions: [{ id: "d1" }] };
    expect(projectSchema.safeParse(broken).success).toBe(false);
  });
});
