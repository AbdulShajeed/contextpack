import { describe, expect, it } from "vitest";
import { generatePack, type PackSource } from "./generate";
import { collectOpenQuestions, isQuestionNote, questionText } from "./questions";

function entry(id: string, text: string) {
  return { id, text, createdAt: "2026-12-04T00:00:00.000Z" };
}

const full: PackSource = {
  title: "  Contextpack ",
  brief: "Keep a project's context in one place. Export it for any AI model.",
  instructions: "Answer briefly.\nShow code first.",
  decisions: [entry("d1", "Use localStorage first"), entry("d2", "Use zod")],
  notes: [
    entry("n1", "Remember to add auth"),
    entry("n2", "Q: Which hosting should we use?"),
    entry("n3", "? Do we need teams"),
  ],
};

const empty: PackSource = {
  title: "Blank",
  brief: "",
  instructions: "",
  decisions: [],
  notes: [],
};

describe("generatePack", () => {
  it("returns a trimmed title, prompt, facts and questions", () => {
    const pack = generatePack(full);

    expect(pack.title).toBe("Contextpack");
    expect(typeof pack.systemPrompt).toBe("string");
    expect(pack.keyFacts.length).toBeGreaterThan(0);
    expect(pack.openQuestions).toHaveLength(2);
  });

  it("puts the sections in a fixed order", () => {
    const { systemPrompt } = generatePack(full);
    const order = [
      'a project called "Contextpack"',
      "Project brief:",
      "Follow these standing instructions:",
      "Decisions already made",
      "Open questions",
    ].map((marker) => systemPrompt.indexOf(marker));

    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("lists decisions and questions as bullets and keeps instruction lines", () => {
    const { systemPrompt } = generatePack(full);

    expect(systemPrompt).toContain("- Use localStorage first\n- Use zod");
    expect(systemPrompt).toContain("- Which hosting should we use?\n- Do we need teams");
    expect(systemPrompt).toContain("Answer briefly.\nShow code first.");
  });

  it("leaves plain notes out of the pack", () => {
    const pack = generatePack(full);

    expect(pack.systemPrompt).not.toContain("Remember to add auth");
    expect(pack.keyFacts.join("\n")).not.toContain("Remember to add auth");
  });

  it("builds key facts from the project, goal and decisions", () => {
    expect(generatePack(full).keyFacts).toEqual([
      "Project: Contextpack",
      "Goal: Keep a project's context in one place.",
      "Decided: Use localStorage first",
      "Decided: Use zod",
    ]);
  });

  it("shortens a long goal to one line", () => {
    const pack = generatePack({ ...full, brief: `${"word ".repeat(100)}end.` });
    const goal = pack.keyFacts.find((fact) => fact.startsWith("Goal: "));

    expect(goal).toBeDefined();
    expect(goal).not.toContain("\n");
    expect(goal!.length).toBeLessThanOrEqual("Goal: ".length + 200);
    expect(goal!.endsWith("…")).toBe(true);
  });

  it("leaves out empty sections for a new project", () => {
    const pack = generatePack(empty);

    expect(pack.systemPrompt).toBe(
      'You are helping me with a project called "Blank". Use the context below in every answer.',
    );
    expect(pack.keyFacts).toEqual(["Project: Blank"]);
    expect(pack.openQuestions).toEqual([]);
  });

  it("ignores blank decisions and does not change its input", () => {
    const source: PackSource = {
      ...empty,
      decisions: [entry("d1", "   "), entry("d2", "Keep it simple")],
    };
    const before = JSON.stringify(source);

    expect(generatePack(source).keyFacts).toEqual([
      "Project: Blank",
      "Decided: Keep it simple",
    ]);
    expect(JSON.stringify(source)).toBe(before);
  });
});

describe("open questions", () => {
  it("recognises the Q:, Question: and ? markers in any case", () => {
    for (const text of ["Q: a", "q:a", "Question: a", "QUESTION : a", "? a", "?a"]) {
      expect(isQuestionNote({ text })).toBe(true);
    }
    for (const text of ["a Q: b", "Quick note", "What now?", ""]) {
      expect(isQuestionNote({ text })).toBe(false);
    }
  });

  it("strips the marker from the question text", () => {
    expect(questionText({ text: "  Q:   Ship it?  " })).toBe("Ship it?");
    expect(questionText({ text: "?Is this ready" })).toBe("Is this ready");
  });

  it("collects questions in order and skips markers with no text", () => {
    const notes = [
      entry("1", "plain"),
      entry("2", "Q: first"),
      entry("3", "Q:   "),
      entry("4", "? second"),
    ];

    expect(collectOpenQuestions(notes)).toEqual(["first", "second"]);
  });
});
