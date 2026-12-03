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
- Projects list with loading and empty states
- Create a project with a title and brief, validated with zod
- Project page at `/projects/[id]` showing the brief, created and updated dates, and a not-found state
- Edit a project's title and brief, and delete a project after a confirm step
- Notes: add, list (newest first) and delete short notes on a project
- Instructions: a text area for standing rules that saves automatically as you type, with a character count
- Local-first storage in the browser (`localStorage`) behind a `ProjectRepository` interface, so a database can replace it later
- Unit tests for validation and persistence

## Roadmap

- [x] Scaffold, landing page and app shell
- [x] Projects list and create form
- [x] Project page with edit, delete, notes and instructions
- [ ] Decisions log on the project page
- [ ] Context pack generator (instructions, facts, open questions)
- [ ] Copy to clipboard and Markdown export
- [ ] Sign-in and server-side storage
- [ ] Deploy, polish, error states
- [ ] Optional: send a pack to a model with your own API key

## Projects, notes and instructions

| Route                 | What it does                                          |
| --------------------- | ----------------------------------------------------- |
| `/projects`           | List of projects, newest update first                 |
| `/projects/new`       | Create a project (title and brief)                    |
| `/projects/[id]`      | Brief, dates, instructions, notes and the delete step |
| `/projects/[id]/edit` | Change the title and brief                            |

**Limits** (validated with zod, so the same rules apply to forms and storage):

| Field        | Rule                             |
| ------------ | -------------------------------- |
| Title        | 1 to 80 characters, trimmed      |
| Brief        | Up to 2000 characters, trimmed   |
| Instructions | Up to 4000 characters            |
| Note         | 1 to 1000 characters, trimmed    |

**How it works**

- `ProjectRepository.update()` validates the patch and only changes the fields you pass. An invalid edit throws and leaves the stored project unchanged.
- Deleting a project removes its instructions and notes with it. The button asks for confirmation first.
- Notes live inside their project. `createNotesRepository(projects)` wraps a `ProjectRepository`, so notes follow the same storage as projects.
- The instructions editor waits 600 ms after the last keystroke, then saves. It also saves once more if you leave the page with unsaved changes.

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
```

## Privacy

Everything is stored in your browser for now. There are no accounts, no servers and no API keys.
