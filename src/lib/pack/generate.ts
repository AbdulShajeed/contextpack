import type { Project } from "@/lib/projects/types";
import { collectOpenQuestions } from "./questions";

/** The parts of a project that go into a context pack. */
export type PackSource = Pick<
  Project,
  "title" | "brief" | "instructions" | "decisions" | "notes"
>;

export type Pack = {
  title: string;
  /** Text to paste at the start of a chat so the model knows the project. */
  systemPrompt: string;
  /** Short, scannable facts: the project, its goal and what is decided. */
  keyFacts: string[];
  /** Questions still open, taken from notes marked "Q:" or "?". */
  openQuestions: string[];
};

const GOAL_MAX_LENGTH = 200;

/** First sentence of the brief, shortened so it reads as a single fact. */
function summarizeBrief(brief: string): string {
  const flat = brief.replace(/\s+/g, " ").trim();
  const sentence = /^.+?[.!?](?=\s|$)/.exec(flat)?.[0] ?? flat;
  if (sentence.length <= GOAL_MAX_LENGTH) return sentence;
  return `${sentence.slice(0, GOAL_MAX_LENGTH - 1).trimEnd()}…`;
}

function section(heading: string, body: string): string {
  return `${heading}\n${body}`;
}

/**
 * Builds a context pack from a project. Empty parts are left out rather than
 * printed as blank sections, so a new project still produces a clean pack.
 */
export function generatePack(source: PackSource): Pack {
  const title = source.title.trim();
  const brief = source.brief.trim();
  const instructions = source.instructions.trim();
  const decisions = source.decisions
    .map((decision) => decision.text.trim())
    .filter(Boolean);
  const openQuestions = collectOpenQuestions(source.notes);

  const sections = [
    `You are helping me with a project called "${title}". Use the context below in every answer.`,
  ];
  if (brief) sections.push(section("Project brief:", brief));
  if (instructions) {
    sections.push(section("Follow these standing instructions:", instructions));
  }
  if (decisions.length > 0) {
    sections.push(
      section(
        "Decisions already made (do not reopen them unless I ask):",
        decisions.map((text) => `- ${text}`).join("\n"),
      ),
    );
  }
  if (openQuestions.length > 0) {
    sections.push(
      section(
        "Open questions (help me answer these when relevant):",
        openQuestions.map((text) => `- ${text}`).join("\n"),
      ),
    );
  }

  const keyFacts = [`Project: ${title}`];
  if (brief) keyFacts.push(`Goal: ${summarizeBrief(brief)}`);
  for (const text of decisions) keyFacts.push(`Decided: ${text}`);

  return { title, systemPrompt: sections.join("\n\n"), keyFacts, openQuestions };
}
