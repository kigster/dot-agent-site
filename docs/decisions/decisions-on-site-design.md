# Decisions on the dota.gent site design

The site markets and documents the `dot-agent` gem (executable `dota`).

## Content

- The gem's [README](https://github.com/kigster/dot-agent#readme) is the source of truth, with one exception: the CLI flow below, which the gem is moving to.
- The site goes live only when the gem is published as version 1.0.0, so it describes a released gem and carries no under-construction notice.
- Skill names in the filter diagram are illustrative; the filters are the README's and run for real at build time.

### CLI flow

```bash
gem install dot-agent
dota generate my-dot-agent-config   # create ~/.config/dot-agent/profile, push it to GitHub (optional REMOTE argument)
dota configure --with vscode        # or cursor, vim, emacs, jetbrains
dota install --dry-run
dota install
dota checkout my-dot-agent-config   # on every other machine: pull the profile into ~/.config/dot-agent/profile
dota refresh                        # pull skill and plugin sources again, update what dota installed
```

- `dota checkout`'s argument is assumed to be the same name `generate` took.

## Audience and job

- Developers who run more than one coding agent on more than one machine.
- One job: show that one profile sets up every agent on every machine, then get the reader to `gem install dot-agent`.

## Colour

- Dark theme: [000814-001d3d-003566-ffc300-ffd60a](https://coolors.co/palette/000814-001d3d-003566-ffc300-ffd60a). `#000814` is the page background.
- Light theme: [cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c](https://coolors.co/palette/cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c). `#FFE8D6` is the page background.
- Every palette colour is used, as solid fills: the site is meant to be colourful.
- The dark palette has only blues and yellows, so dark mode adds two derived colours: light blue `#9AC8FD` (from `#003566`) and orange `#FE7802` (from `#FFC300`). Both carry black text.
- Dark colour-coding tones, in order: light blue, amber `#FFC300`, orange, blue `#003566`.
- The hero's instruction files sit in rounded boxes, 10px apart, each centred on its wire: orange in dark mode, raised cream in light mode.
- Fills encode identity: tones 1–4 colour the four install steps (pipeline stage, numbered step), the three filter sources (tab, margin note, gate, installed chips), the three machines and the three gems.
- Sections alternate between the background and a band colour. The footer is a solid band (yellow in dark, olive in light).
- Where a palette colour fails WCAG AA as text, text uses a derived shade of the same hue (marked `derived` in `src/data/tokens.ts`).
- The navigation bar is fixed to the top, darker than the page at 90% opacity (black in dark mode, `#2B2D24` in light), with links as rounded pills: a yellow `#FFD60A` border, filled yellow with dark text on hover.
- Dark is the default. The system preference picks light; a header toggle overrides and is remembered.

## Type

- Barlow Condensed 600 for headings, Source Serif 4 for body, IBM Plex Mono for code, all bundled from `@fontsource`.
- 1.25 scale from an 18px body; measure at most 68ch.

## Diagrams

| Diagram       | Section           | Shows                                                                                                                                     |
| :------------ | :---------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| Wiring        | Hero              | Six instruction files, each a relative symlink to `~/.agents/AGENTS.md`, with the private profile's AGENTS.md appended into it from above |
| Filtering     | Configuration     | Skill names running through `include_skills` / `exclude_skills`                                                                           |
| Installing    | What install does | Profile → installs → assembles → copies → links, in step with the list                                                                    |
| Every machine | Get started       | One profile checked out and installed on three machines                                                                                   |

- Motion (MIT) drives them. GSAP was rejected: its free licence forbids use in tools that compete with Webflow.
- Static HTML is the final state; JavaScript rewinds and plays it when it scrolls into view. Replay buttons and tab switches restart a play, superseding the previous one.
- Under reduced motion nothing animates and Replay buttons are hidden.
- Below 760px the wiring diagram becomes an `ls -l` listing.

## Stack

- Astro 7, static output. Shiki (through Astro's `<Code>`) highlights code with a CSS-variables theme.
- Libraries over hand-written code: Motion, d3-shape, culori, marked, shell-quote, astro-seo, astro-icon, astro-og-canvas, @astrojs/sitemap, astro-robots-txt.
- bun unit tests, Prettier, `astro check`, Cypress with cypress-axe, GitHub Actions CI.
- Vercel builds `main` on every push; pull requests get preview deployments.
