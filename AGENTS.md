# AGENTS.md

Instructions for coding agents working on the dota.gent site.

## What this is

- The marketing and documentation site for the `dot-agent` gem (executable `dota`).
- The gem's [README](https://github.com/kigster/dot-agent#readme) is the source of truth for what `dota` does. Never claim a feature it does not describe on `main`.

## Rules

- Content lives in `src/data/*.ts`; components only render it. Change copy there.
- The site's address is `site.url` in `src/data/site.ts`; never write it anywhere else. Search titles, descriptions and structured data live in `src/data/seo.ts` and claim only what the page says.
- Colours come only from `src/data/tokens.ts`. Every theme must use every colour of its palette, and every text pairing must pass WCAG AA; `tests/contrast.test.ts` enforces both.
- Headings use Barlow Condensed 600 from `@fontsource`, never a CDN.
- Prefer an established library to hand-written code (Shiki, Motion, d3-shape, culori, marked, shell-quote).
- Diagrams render their final state as static HTML, then animate with Motion. They must work with JavaScript off and under reduced motion.

## Before you push

```bash
just lint && just test && just test-built && just e2e
```

Pushing to `main` deploys to production on Vercel. Work on a branch and open a pull request.
