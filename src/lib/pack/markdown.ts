import type { Pack } from "./generate";

/** A code fence longer than any run of backticks inside the text. */
function fenceFor(text: string): string {
  const longest = Math.max(
    0,
    ...(text.match(/`+/g) ?? []).map((run) => run.length),
  );
  return "`".repeat(Math.max(3, longest + 1));
}

function bullets(items: string[]): string {
  return items.map((item) => `- ${item.replace(/\s*\n\s*/g, " ")}`).join("\n");
}

/**
 * Serializes a pack as Markdown. The system prompt sits in a code block so it
 * can be copied exactly; empty lists are left out.
 */
export function packToMarkdown(pack: Pack): string {
  const fence = fenceFor(pack.systemPrompt);
  const parts = [
    `# Context pack: ${pack.title}`,
    `## System prompt\n\n${fence}text\n${pack.systemPrompt}\n${fence}`,
  ];
  if (pack.keyFacts.length > 0) {
    parts.push(`## Key facts\n\n${bullets(pack.keyFacts)}`);
  }
  if (pack.openQuestions.length > 0) {
    parts.push(`## Open questions\n\n${bullets(pack.openQuestions)}`);
  }
  return `${parts.join("\n\n")}\n`;
}
