# Decisions on the dota.gent site design

The site markets and documents the `dot-agent` gem (executable `dota`).

## Content

- The gem's [README](https://github.com/kigster/dot-agent#readme) on `main` is the source of truth. A command goes on a page only after the pull request that adds it has merged there.
- Commands still being built live in `src/data/upcoming.ts`, which nothing renders. `tests/upcoming.test.ts` fails when any other source file names one.
- The site goes live only when the gem is published as version 1.0.0, so it describes a released gem and carries no under-construction notice.
- The bundled skill names in the filter diagram are the gem's; the others are illustrative. The filters run for real at build time, and the longest is shortened from the README's.
- `dota checkout` is always shown with a git address: it does not accept the bare name `generate` takes.
- The commands section groups commands by job, under five headings: See how it fits together, Create and share your profile, Manage agentic environment, Configuration, and Other.

## Audience and job

- Developers who run more than one coding agent on more than one machine.
- One job: show that one profile sets up every agent on every machine, then get the reader to `gem install dot-agent`.

## Colour

- Dark theme: [171714-22221e-393a32-ffb87d-ffd278](https://coolors.co/palette/171714-22221e-393a32-ffb87d-ffd278). `#171714` is the page background.
- Light theme: [cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c](https://coolors.co/palette/cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c). `#FFE8D6` is the page background.
- Every palette colour is used, as solid fills: the site is meant to be colourful.
- Dark mode adds two derived colours: sage `#C0CDA4` and orange `#EF9868` (from `#FFB87D`). Both carry near-black text.
- Dark colour-coding tones, in order: sage, `#FFB87D`, orange, `#393A32`.
- The hero's instruction files sit in rounded boxes, 10px apart, each centred on its wire: orange in dark mode, raised cream in light mode.
- Fills encode identity: tones 1–4 colour the four install steps (pipeline stage, numbered step), the three filter sources (tab, margin note, gate, installed chips), the three machines and the three gems. In the lifecycle, tones 1 and 2 are the first and the other machines, and tone 3 is what happens later.
- Sections alternate between the background and a band colour. The footer is a solid band (yellow in dark, olive in light).
- Where a palette colour fails WCAG AA as text, text uses a derived shade of the same hue (marked `derived` in `src/data/tokens.ts`).
- The navigation bar is fixed to the top, darker than the page at 90% opacity (black in dark mode, `#2B2D24` in light), with links as rounded pills: a yellow `#FFD278` border, filled yellow with dark text on hover.
- Dark is the default. The system preference picks light; a header toggle overrides and is remembered.

## Type

- Barlow Condensed 600 for headings, Source Serif 4 for body, IBM Plex Mono for code, all bundled from `@fontsource`.
- 1.25 scale from an 18px body; measure at most 68ch.

## Diagrams

| Diagram       | Section              | Shows                                                                                                                                     |
| :------------ | :------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| Wiring        | Hero                 | Six instruction files, each a relative symlink to `~/.agents/AGENTS.md`, with the private profile's AGENTS.md appended into it from above |
| Filtering     | Configuration        | Skill names running through `include_skills` / `exclude_skills`                                                                           |
| Installing    | What install does    | Profile → installs → assembles → copies → links, in step with the list                                                                    |
| Every machine | Get started          | One profile checked out and installed on three machines                                                                                   |
| Lifecycle     | Which command to run | The private repository in the middle, the commands for each situation around it, and the push, clone and pull between them                |

- Motion (MIT) drives them. GSAP was rejected: its free licence forbids use in tools that compete with Webflow.
- Static HTML is the final state; JavaScript rewinds and plays it when it scrolls into view. Replay buttons and tab switches restart a play, superseding the previous one.
- Under reduced motion nothing animates and Replay buttons are hidden.
- The lifecycle component takes its flow as a property, so a new flow is new data. Where it has no room for two rows it stacks the cards and draws only the wires between neighbours.
- Below 760px the wiring diagram becomes an `ls -l` listing.

## Stack

- Astro 7, static output. Shiki (through Astro's `<Code>`) highlights code with a CSS-variables theme.
- Libraries over hand-written code: Motion, d3-shape, culori, marked, shell-quote, astro-seo, astro-icon, astro-og-canvas, @astrojs/sitemap, astro-robots-txt.
- bun unit tests, Prettier, `astro check`, Cypress with cypress-axe, GitHub Actions CI.
- Vercel builds `main` on every push; pull requests get preview deployments.
