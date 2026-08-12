# Capoeira Workbench Handoff

## Vision

This project is Eva's personal Capoeira roda thinking workbench. It is not a marketing site and not a backend product yet. The first version should help Eva review real games, observe video, extract recurring situations, connect ideas from Nestor Capoeira and class, and turn those ideas into one small experiment for the next roda.

## Current State

- Project scaffold: Vite + React static app.
- Deployment target: GitHub Pages-compatible static build.
- Content source: Markdown files in `content/` with YAML-like frontmatter.
- Personal thinking notes (`心得随记`): browser `localStorage`.
- Backend/login/database: intentionally not included in v1.
- The visible top-level navigation has been reduced to four main modules: Roda Journal, Situations, Game Concepts, and Movement & Flow.
- Music/toque and source/library entries still exist as searchable/related detail pages, but they are not top-level modules yet.

## Language Strategy

- Chinese is the main understanding language.
- English appears alongside Chinese for titles, summaries, notes, search, and international reference use.
- Portuguese is an original-term layer, not a third full UI language.
- Use Portuguese for movement names, music lyrics, roda phrases, instruments, and cultural terms.
- `Glossary` is not a top-level module. Glossary-like behavior should emerge from indexed `term.pt`, pronunciation, and explanations across modules.

## Core Modules

1. `Roda Journal`: concrete reviews of Eva's own roda, observed roda, or video clips.
2. `Situations`: recurring game situations extracted from journal entries, such as being pressured to the edge.
3. `Game Concepts`: strategy and thinking concepts, including distance, dialogue, malicia, mandinga, rhythm, and ideas from books/classes.
4. `Movement & Flow`: movement material organized by entry, exit, connection, and usefulness in specific game situations.

Supporting content:

- `Music / Toque`: hidden from top-level navigation for now; use as related context or a field in journal entries.
- `Source`: hidden from top-level navigation for now; use for books, videos, chapters, excerpts, and citations when needed.
- `心得随记`: global cross-page thinking notes, not a module. They can contain reading thoughts, roda observations, body sensations, or next experiments, and default to the current page.

## Content Model

Markdown files live under `content/<module>/`. Frontmatter is parsed by `src/data/content.js`.

Minimum recommended frontmatter:

```yaml
id: pressured-to-edge
type: situation
title:
  zh: 被压到 roda 边缘
  en: Being Pressured to the Edge
summary:
  zh: 对方持续逼近时，自己退到边缘、节奏变窄、选择变少的常见局面。
  en: A common game situation where pressure narrows your rhythm, space, and options.
term:
  pt: Roda
  pronunciation: ho-dah
tags:
  - spacing
  - pressure
level: beginner
status: active
relatedIds:
  movements: []
  sequences: []
  training: []
  context: []
  situations: []
  concepts: []
  flow: []
  musicLanguage: []
  library: []
createdAt: 2026-08-12
updatedAt: 2026-08-12
```

Useful Roda Journal fields to add over time:

```yaml
journalKind: my-roda | observed-roda | video
videoUrl:
timestamp:
players:
toque:
pace: slow | medium | fast
mainSituation:
nextExperiment:
```

## Architecture Notes

- Keep long-term knowledge in `content/`; avoid storing important study material in localStorage.
- Keep informal note storage isolated in `src/storage/trainingLogs.js` so it can later become an API adapter.
- `src/data/content.js` maps old content types into the new structure for continuity: `training -> journal`, `context -> concept`, `movement/sequence -> flow`, `music-language -> toque`, and `library -> source`.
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

- Add real Roda Journal entries from class, personal games, and watched videos.
- Extract repeated journal patterns into Situations.
- Add Game Concepts while reading Nestor Capoeira's `Roots of the Dance-Fight-Game`.
- Improve Markdown body rendering if content becomes more article-like.
- Add import/export for localStorage informal notes before using this heavily across computers.
- Later migration path: replace `src/storage/trainingLogs.js` with a backend API and map Markdown content to database records or CMS entries.
