# Contextpack

Keep a project's brief, decisions, instructions and notes in one place, then export a short **context pack** you can paste into any AI model.

[![CI](https://github.com/AbdulShajeed/contextpack/actions/workflows/ci.yml/badge.svg)](https://github.com/AbdulShajeed/contextpack/actions/workflows/ci.yml)

## The problem

- **Long chats lose context.** Models drift, forget constraints and ignore earlier decisions.
- **Switching models is painful.** Moving between ChatGPT and Claude means rebuilding the brief and rules by hand.
- **Context is scattered** across docs, old chats and your head.

## The idea

Write the context down once per project. When a chat goes off the rails, or you move to another model, generate a compact pack (instructions first, then facts, then open questions) and paste it into a fresh conversation.

## Features

Available now:

- Landing page explaining the problem and the product
- App shell with navigation
- Projects list with loading placeholders and a friendly empty state
- Create a project with a title and brief, validated with zod
- Project page at `/projects/[id]` showing the brief, created and updated dates, and a not-found state
- Edit a project's title and brief, and delete a project after a confirm step
- Notes: add, list (newest first) and delete short notes on a project, with a tip on marking open questions
- Instructions: a text area for standing rules that saves automatically as you type, with a character count
- Decisions log: add, edit and remove decisions on the project page
- Context pack: a system prompt, key facts and open questions built from the project, with a preview page, copy to clipboard and Markdown download
- Backup and restore: download every project as a JSON file, or replace what is in this browser from a previous backup (the file is validated before anything is overwritten)
- Loading placeholders that match the page layout, plus an error page and a not-found page
- Local-first storage in the browser (`localStorage`) behind a `ProjectRepository` interface, so a database can replace it later
- Unit tests for validation, persistence and backup files

## Roadmap

- [x] Scaffold, landing page and app shell
- [x] Projects list and create form
- [x] Project page with edit, delete, notes and instructions
- [x] Decisions log on the project page
- [x] Context pack generator (instructions, facts, open questions)
- [x] Copy to clipboard and Markdown export
- [ ] Sign-in and server-side storage
- [x] Polish: empty states, loading placeholders, error and not-found pages, backup and restore
- [ ] Deploy
- [ ] Optional: send a pack to a model with your own API key

## Projects, notes and instructions

| Route                 | What it does                                          |
| --------------------- | ----------------------------------------------------- |
| `/projects`           | List of projects, newest update first                 |
| `/projects/new`       | Create a project (title and brief)                    |
| `/projects/[id]`      | Brief, dates, instructions, notes and the delete step |
| `/projects/[id]/edit` | Change the title and brief                            |
| `/projects/[id]/pack` | Context pack preview, copy and download               |

**Limits** (validated with zod, so the same rules apply to forms and storage):

| Field        | Rule                             |
| ------------ | -------------------------------- |
| Title        | 1 to 80 characters, trimmed      |
| Brief        | Up to 2000 characters, trimmed   |
| Instructions | Up to 4000 characters            |
| Note         | 1 to 1000 characters, trimmed    |
| Decision     | 1 to 500 characters, trimmed     |

**How it works**

- `ProjectRepository.update()` validates the patch and only changes the fields you pass. An invalid edit throws and leaves the stored project unchanged.
- Deleting a project removes its instructions and notes with it. The button asks for confirmation first.
- Notes live inside their project. `createNotesRepository(projects)` wraps a `ProjectRepository`, so notes follow the same storage as projects.
- The instructions editor waits 600 ms after the last keystroke, then saves. It also saves once more if you leave the page with unsaved changes.

## Backup and restore

Projects live in this browser, so a backup is the way to move them or keep a copy. On the projects page:

- **Download backup** saves a `contextpack-backup-YYYY-MM-DD.json` file of every project, including briefs, instructions, decisions and notes.
- **Restore from file** asks you to confirm, then replaces everything stored in this browser with the projects in the file. Download a backup first if you want to keep what you have.
- `parseBackupJson(text)` checks the file before a restore. The format is `{ format: "contextpack-backup", version: 1, exportedAt, projects }`. Invalid JSON, a different format, a newer version, or a damaged project is rejected and storage is left unchanged.

## Decisions and context packs

### Decisions

Record what is already settled, such as "We use localStorage until accounts exist". The **Decisions** panel on the project page lets you add, edit and remove decisions. The newest one is shown first, and editing keeps the original date. `createDecisionsRepository(projects)` works like the notes repository and stores decisions inside the project.

### Open questions

Notes double as open questions. Start a note with `Q:`, `Question:` or `?` (any case) and it goes into the pack as an open question, without the marker. Other notes stay private to the project page.

### Context packs

Open **Context pack** on a project to see the pack. `generatePack(project)` returns:

| Part             | Contents                                                                              |
| ---------------- | ------------------------------------------------------------------------------------- |
| `systemPrompt`   | Intro, brief, standing instructions, decisions and open questions, in that order      |
| `keyFacts`       | `Project:`, `Goal:` (first sentence of the brief) and one `Decided:` line per decision |
| `openQuestions`  | Questions from marked notes, oldest first                                             |

Empty parts are left out, so a brand-new project still gives a clean one-line prompt.

### Export

- **Copy as Markdown** puts the pack on the clipboard and shows "Copied" for two seconds.
- **Download .md** saves it as `<project-title>-context-pack.md`.
- `packToMarkdown(pack)` writes a `# Context pack` title, the system prompt in a code block (the fence grows if the prompt contains backticks), then Key facts and Open questions lists.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, zod, Vitest.

## Getting started

Requires Node.js 20.19 or newer (Node 24 recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the dev server            |
| `npm run build`     | Production build                |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | TypeScript type check           |
| `npm test`          | Run unit tests once with Vitest |

## Project structure

```
src/
  app/                 Routes (landing page, (app)/projects)
  components/          UI components
  lib/projects/        Types, zod schemas and the project repository
  lib/notes/           Note schema and the per-project notes repository
  lib/decisions/       Decision schema and the per-project decisions repository
  lib/pack/            Pack generator, open questions, Markdown export, file names
  lib/backup/          Backup file schema, export, restore and tests
```

## Accessibility

- A "Skip to content" link is the first focusable control on every page.
- Buttons, links and dialogs show a clear focus ring when you tab to them.
- Delete and restore confirmations can be dismissed with Escape, and the dialog is focused when it opens.
- Loading placeholders use `role="status"` and a text label for assistive tech. Animations are reduced when the OS asks for less motion.
- Icon-only or repeated actions (delete note, edit or remove a decision) have a unique accessible name.

## Privacy

Everything is stored in your browser for now. There are no accounts, no servers and no API keys. Backup files are written to your computer and are never uploaded.
