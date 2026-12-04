import { describe, expect, it } from "vitest";
import { packFilename } from "./filename";

describe("packFilename", () => {
  it("makes a lowercase, dashed name ending in .md", () => {
    expect(packFilename("Contextpack")).toBe("contextpack-context-pack.md");
    expect(packFilename("My Big  Project")).toBe("my-big-project-context-pack.md");
  });

  it("removes accents and unsafe characters", () => {
    expect(packFilename("Café / Résumé: v2?")).toBe("cafe-resume-v2-context-pack.md");
    expect(packFilename('..\\evil"name')).toBe("evil-name-context-pack.md");
  });

  it("falls back to a generic name when nothing usable is left", () => {
    expect(packFilename("???")).toBe("project-context-pack.md");
    expect(packFilename("日本語")).toBe("project-context-pack.md");
  });

  it("keeps long titles to a reasonable length without a trailing dash", () => {
    const name = packFilename(`${"word ".repeat(40)}`);

    expect(name.endsWith("-context-pack.md")).toBe(true);
    expect(name.length).toBeLessThanOrEqual(60 + "-context-pack.md".length);
    expect(name).not.toContain("--");
  });
});
