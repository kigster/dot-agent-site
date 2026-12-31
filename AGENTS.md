# AGENTS.md

Instructions for coding agents working on the dota.gent site.

## What this is

- The marketing and documentation site for the `dot-agent` gem (executable `dota`).
- The gem's [README](https://github.com/kigster/dot-agent#readme) is the source of truth for what `dota` does. Never claim a feature it does not describe on `main`.

## Rules

- Content lives in `src/data/*.ts`; pages and components render it. A sentence that introduces one page may stand in that page.
- The site's address is `site.url` in `src/data/site.ts`; never write it anywhere else. Titles and descriptions live in `src/data/pages.ts`, structured data in `src/data/seo.ts`; both claim only what the page says.
- The site is separate pages, never one that scrolls. A new topic is a new page: add it to `src/data/pages.ts` and `src/pages/`. It must fit 1280×720 without scrolling, hiding anything or shrinking text; `cypress/e2e/pages.cy.ts` checks every page, and that sentences are 16px or more.
- A diagram shows its final state when the page opens and plays only from its Replay button (`playOnRequest` in `src/scripts/motionKit.ts`). Only the film on the home page also plays by itself, once in a visit (`playOnceInView`).
- Colours come only from `src/data/tokens.ts`. Every theme must use every colour of its palette, and every text pairing must pass WCAG AA; `tests/contrast.test.ts` enforces both.
- Headings use Barlow Condensed 600 from `@fontsource`, never a CDN.
- Prefer an established library to hand-written code (Shiki, Motion, d3-shape, culori, marked, shell-quote).
- Diagrams render their final state as static HTML, then animate with Motion. They must work with JavaScript off and under reduced motion.

## Before you push

Test suite: 1 min 55 s, 684 tests (unit, built pages, Cypress), 2026-12-23, local

```bash
just lint && just test && just test-built && just e2e && just fit
```

Pushing to `main` deploys to production on Vercel. Work on a branch and open a pull request.
