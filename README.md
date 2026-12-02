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
- Local-first storage in the browser (`localStorage`) behind a `ProjectRepository` interface, so a database can replace it later
- Unit tests for validation and persistence

## Roadmap

- [x] Scaffold, landing page and app shell
- [x] Projects list and create form
- [ ] Project detail page: edit brief, instructions, decisions and notes
- [ ] Context pack generator (instructions, facts, open questions)
- [ ] Copy to clipboard and Markdown export
- [ ] Sign-in and server-side storage
- [ ] Deploy, polish, error states
- [ ] Optional: send a pack to a model with your own API key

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
```

## Privacy

Everything is stored in your browser for now. There are no accounts, no servers and no API keys.
