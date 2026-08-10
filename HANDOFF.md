# Capoeira Workbench Handoff

## Vision

This project is a personal Capoeira learning workbench. It is not a marketing site and not a backend product yet. The first version should help Eva collect, connect, and revisit what she learns: movements, sequences, training focus, roda context, music/language, and source materials.

## Current State

- Project scaffold: Vite + React static app.
- Deployment target: GitHub Pages-compatible static build.
- Content source: Markdown files in `content/` with YAML-like frontmatter.
- Personal informal notes (`心得随记`): browser `localStorage`.
- Backend/login/database: intentionally not included in v1.

## Language Strategy

- Chinese is the main understanding language.
- English appears alongside Chinese for titles, summaries, notes, search, and international reference use.
- Portuguese is an original-term layer, not a third full UI language.
- Use Portuguese for movement names, music lyrics, roda phrases, instruments, and cultural terms.
- `Glossary` is not a top-level module. Glossary-like behavior should emerge from indexed `term.pt`, pronunciation, and explanations across modules.

## Core Modules

1. `Movements`: individual movement building blocks.
2. `Sequences`: combinations and transitions between movements.
3. `Training Plan`: goals, planned practice focus, review prompts, and training structure.
4. `Roda & Context`: etiquette, strategy, distance, rhythm relationship, styles, and game situations.
5. `Music & Language`: lyrics, instruments, rhythms, Portuguese phrases, and call-and-response.
6. `Library`: books, courses, videos, articles, excerpts, citations, and personal interpretation.

## Content Model

Markdown files live under `content/<module>/`. Frontmatter is parsed by `src/data/content.js`.

Minimum recommended frontmatter:

```yaml
id: ginga
type: movement
title:
  zh: 金加
  en: Ginga
  pt: Ginga
summary:
  zh: Capoeira 的基础移动方式。
  en: The foundational movement pattern in Capoeira.
term:
  pt: Ginga
  pronunciation: zhin-gah
tags:
  - foundation
  - movement
level: beginner
status: active
relatedIds:
  movements: []
  sequences: []
  training: []
  context: []
  musicLanguage: []
  library: []
createdAt: 2026-08-10
updatedAt: 2026-08-10
```

Extra sequence fields:

```yaml
moves:
  - ginga
  - esquiva lateral
focusAreas:
  - balance
  - timing
commonMistakes:
  - rushing the rhythm
```

## Architecture Notes

- Keep long-term knowledge in `content/`; avoid storing important study material in localStorage.
- Keep informal note storage isolated in `src/storage/trainingLogs.js` so it can later become an API adapter.
- Treat `Training Plan` content and `心得随记` entries as separate concepts: plans live in Markdown, personal notes live in localStorage.
- `心得随记` entries are page-linked notes: the current detail page is the default association, the page only shows notes linked to itself, and notes can be edited or deleted from that page.
- Left-side `心得随记` is a collapsed global browser for recent/all notes; clicking a note should navigate to its associated content page.
- Related cards are navigation controls and should always jump to the related content page while synchronizing the active module.
- Keep content loading and relationship logic in `src/data/`.
- Prefer simple, readable Markdown files over clever abstractions while the structure is still evolving.

## Development Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## GitHub Pages

`vite.config.js` uses `base: "./"` so built files work under a project path. To deploy, build with `npm run build` and publish `dist/` through the chosen GitHub Pages workflow.

## Next Steps

- Add more real study content from classes, books, and videos.
- Improve Markdown body rendering if content becomes more article-like.
- Add import/export for localStorage informal notes before using this heavily across computers.
- Later migration path: replace `src/storage/trainingLogs.js` with a backend API and map Markdown content to database records or CMS entries.
