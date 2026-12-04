import { describe, expect, it } from "vitest";
import type { Pack } from "./generate";
import { packToMarkdown } from "./markdown";

const pack: Pack = {
  title: "Contextpack",
  systemPrompt: "You are helping me.\n\nDecisions:\n- Use zod",
  keyFacts: ["Project: Contextpack", "Decided: Use zod"],
  openQuestions: ["Which hosting?"],
};

describe("packToMarkdown", () => {
  it("writes the title, system prompt, facts and questions in order", () => {
    expect(packToMarkdown(pack)).toBe(
      [
        "# Context pack: Contextpack",
        "",
        "## System prompt",
        "",
        "```text",
        "You are helping me.",
        "",
        "Decisions:",
        "- Use zod",
        "```",
        "",
        "## Key facts",
        "",
        "- Project: Contextpack",
        "- Decided: Use zod",
        "",
        "## Open questions",
        "",
        "- Which hosting?",
        "",
      ].join("\n"),
    );
  });

  it("leaves out empty lists", () => {
    const markdown = packToMarkdown({ ...pack, keyFacts: [], openQuestions: [] });

    expect(markdown).toContain("## System prompt");
    expect(markdown).not.toContain("## Key facts");
    expect(markdown).not.toContain("## Open questions");
  });

  it("uses a longer fence when the prompt contains code fences", () => {
    const markdown = packToMarkdown({
      ...pack,
      systemPrompt: "Use this:\n```ts\nconst a = 1;\n```",
    });

    expect(markdown).toContain("````text\nUse this:\n```ts\nconst a = 1;\n```\n````");
  });

  it("keeps each fact on one bullet line", () => {
    const markdown = packToMarkdown({ ...pack, keyFacts: ["one\ntwo"] });

    expect(markdown).toContain("- one two\n");
  });

  it("ends with a single newline", () => {
    const markdown = packToMarkdown(pack);

    expect(markdown.endsWith("\n")).toBe(true);
    expect(markdown.endsWith("\n\n")).toBe(false);
  });
});
