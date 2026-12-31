# dota.gent

[![CI](https://github.com/kigster/dot-agent-site/actions/workflows/ci.yml/badge.svg)](https://github.com/kigster/dot-agent-site/actions/workflows/ci.yml)

The website for [dot-agent](https://github.com/kigster/dot-agent), the gem whose `dota` executable sets up every coding agent on every machine from one profile.

- Astro 7, static output, served by Vercel.
- Every push to `main` deploys to production; every pull request gets a preview deployment.
- One page per topic, each fitting a laptop screen, with a fixed navigation and a 350ms fade from page to page, and the left and right arrow keys to move between pages.
- Light and dark themes, each built from one Coolors palette.
- A film of the setup on the home page, which plays once by itself (Motion).
- Five diagrams, shown whole and played by a Replay button: instruction symlinks, skill filters, the install pipeline, one profile on every machine, and the lifecycle of a setup.

## Develop

```bash
just setup       # bun install
just dev         # http://localhost:4321
just lint        # Prettier and astro check
just test        # unit tests with coverage
just test-built  # build, then check tags, addresses, pictures and the sitemap in dist/
just e2e         # build, then Cypress with axe accessibility checks
just fit         # build, then check in WebKit and Firefox that every page fits
just ci          # everything CI runs
just check-live  # read https://dota.gent as crawlers do, after a deploy
```

Requires [bun](https://bun.sh) and Node.js 26, and Google Chrome for the end-to-end tests: the browser inside Cypress is older and misses faults that visitors see.

## Layout

| Path              | What it holds                                                   |
| :---------------- | :-------------------------------------------------------------- |
| `src/data/`       | The list of pages, the content, and the colour tokens           |
| `src/lib/`        | Pure logic: skill filters, symlink paths, diagram geometry      |
| `src/pages/`      | One file per page; `src/data/pages.ts` lists them in order      |
| `src/layouts/`    | The frame of every page: head, bars, coloured panel             |
| `src/components/` | The diagrams, tables, command lists and bars                    |
| `src/scripts/`    | Browser code: diagram playback, copy buttons, theme switching   |
| `src/lib/images/` | The social card and the icons, drawn at build time              |
| `checks/`         | Checks of the built pages in `dist/`                            |
| `scripts/`        | The live check, and the picture for the gem's GitHub repository |
| `tests/`          | bun unit tests                                                  |
| `cypress/e2e/`    | End-to-end, diagram and accessibility tests                     |
| `docs/decisions/` | Design decisions                                                |

## Deploy

Vercel's Git integration builds with `bun run build` and serves `dist/` (see `vercel.json`). Pushing to `main` is the release. Run `just check-live` after it.

---

© 2026 Konstantin Gredeskoul, MIT License
