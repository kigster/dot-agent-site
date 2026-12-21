# dota.gent

[![CI](https://github.com/kigster/dot-agent-site/actions/workflows/ci.yml/badge.svg)](https://github.com/kigster/dot-agent-site/actions/workflows/ci.yml)

The website for [dot-agent](https://github.com/kigster/dot-agent), the gem whose `dota` executable sets up every coding agent on every machine from one profile.

- Astro 7, static output, served by Vercel.
- Every push to `main` deploys to production; every pull request gets a preview deployment.
- Light and dark themes, each built from one Coolors palette.
- Five animated diagrams (Motion): instruction symlinks, skill filters, the install pipeline, one profile on every machine, and the lifecycle of a setup.

## Develop

```bash
just setup     # bun install
just dev       # http://localhost:4321
just lint      # Prettier and astro check
just test      # unit tests with coverage
just e2e       # build, then Cypress with axe accessibility checks
just ci        # everything CI runs
```

Requires [bun](https://bun.sh) and Node.js 26.

## Layout

| Path              | What it holds                                                        |
| :---------------- | :------------------------------------------------------------------- |
| `src/data/`       | All copy and content, one module per section, plus the colour tokens |
| `src/lib/`        | Pure logic: skill filters, symlink paths, diagram geometry           |
| `src/components/` | One Astro component per section or diagram                           |
| `src/scripts/`    | Browser code: diagram playback, copy buttons, theme switching        |
| `src/pages/og/`   | The Open Graph image, rendered at build time                         |
| `tests/`          | bun unit tests                                                       |
| `cypress/e2e/`    | End-to-end, diagram and accessibility tests                          |
| `docs/decisions/` | Design decisions                                                     |

## Deploy

Vercel's Git integration builds with `bun run build` and serves `dist/` (see `vercel.json`). Pushing to `main` is the release.

---

© 2026 Konstantin Gredeskoul, MIT License
