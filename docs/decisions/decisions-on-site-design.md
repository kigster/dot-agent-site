# Decisions on the dota.gent site design

The site markets and documents the `dot-agent` gem (executable `dota`).

## Content

- The gem's [README](https://github.com/kigster/dot-agent#readme) and command code on `main` are the source of truth. The site describes dota 1.1.0, and only what is on `main`.
- A command that deletes what dota did not install says so where it is shown: the listing first, then the backup, then the warning.
- The home page says what dota is and which problem it solves in the words of the gem's `docs/dota-explanation.adoc`.
- The site is live and describes dota 1.1.0, so it carries no under-construction notice. The owner still has to publish 1.1.0 on rubygems.org: until then `gem install dot-agent` installs an older version without these commands.
- The bundled skill names in the filter diagram are the gem's; the others are illustrative. The filters run for real at build time, and the longest is shortened from the README's.
- `dota local clone` is always shown with a git address: it does not accept the bare name `dota local generate` takes.
- The commands section uses the headings of `dota --help`. The `concept` commands, which have none there, come first under See how it fits together.

## Address and search

- The main address is `https://dota.gent`. It is written once, as `site.url` in `src/data/site.ts`; canonical links, Open Graph tags, the sitemap, `robots.txt` and the structured data derive from it. No built file names `www` or a `*.vercel.app` address.
- `www.dota.gent` redirects to it. That is a domain setting in Vercel, not a rule in `vercel.json`, where it could loop with the setting.
- The `*.vercel.app` copies answer `X-Robots-Tag: noindex`. The 404 page is `noindex`, with no canonical link and no card.
- Search titles and descriptions live in `src/data/seo.ts`, apart from the visible words. Compact link previews show the title and about 25 characters of the description, so both start with the point.
- The structured data describes the website, the software (`SoftwareApplication`) and the author, with facts the page states. It has no price, rating or version. Google shows a rich result for software only with a rating, so none is expected.
- The sitemap dates the home page by its last commit, and gives no date when a shallow clone hides it.
- `llms.txt` is a short map for coding agents. Search engines do not use it.

## Social card and icons

- One card, 1200×630, for every network: the headline set as a block, one line on what dota does, the install command, and a wire from it to each machine. It is dark, like the default theme.
- Several apps crop it to a centred square, so every word but two machine names stays inside that square. No network needs a separate square picture.
- The build draws it from `src/data/` with satori and sharp, as outlines, so its words cannot go stale. It stays under 300 kB: WhatsApp documents a limit of 600 kB, and older reports say 300.
- The card was at `/og/index.png` before; that address redirects to it for good, so links already shared keep their picture.
- The picture for the gem's GitHub repository is the same card at 1280×640, in `docs/social/`. A test fails when its words differ from the site's; `just github-card` redraws it, and the owner uploads it by hand.
- The icon is the square of the wordmark on the page's dark ground, drawn at build time from the colour tokens.

## Speed

- The styles are inside the page: one page is all most visitors read, and they no longer delay its first paint.
- The heading and body fonts are preloaded, so the page does not shift when they arrive.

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
- Fills encode identity: tones 1–4 colour the four install steps (pipeline stage, numbered step), the three filter sources (tab, margin note, gate, installed chips), the three machines and the three gems. In the lifecycle, tones 1 and 2 are the first and the other machines, tone 3 is everyday use, and tone 4 is leaving and what is optional.
- Sections alternate between the background and a band colour. The footer is a solid band (yellow in dark, olive in light).
- Where a palette colour fails WCAG AA as text, text uses a derived shade of the same hue (marked `derived` in `src/data/tokens.ts`).
- The navigation bar is fixed to the top, darker than the page at 90% opacity (black in dark mode, `#2B2D24` in light), with links as rounded pills: a yellow `#FFD278` border, filled yellow with dark text on hover.
- Dark is the default. The system preference picks light; a header toggle overrides and is remembered.

## Type

- Barlow Condensed 600 for headings, Source Serif 4 for body, IBM Plex Mono for code, all bundled from `@fontsource`.
- 1.25 scale from an 18px body; measure at most 68ch.

## Diagrams

| Diagram       | Section              | Shows                                                                                                                                      |
| :------------ | :------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| Wiring        | Hero                 | Every instruction file, each a relative symlink to `~/.agents/AGENTS.md`, with the private profile's AGENTS.md appended into it from above |
| Filtering     | Configuration        | Skill names running through `include_skills` / `exclude_skills`                                                                            |
| Installing    | What install does    | Profile → installs → assembles → copies → links, in step with the list                                                                     |
| Every machine | Get started          | One profile checked out and installed on three machines                                                                                    |
| Lifecycle     | Which command to run | The private repository in the middle, the commands for each situation around it, and the push, clone and pull between them                 |

- Motion (MIT) drives them. GSAP was rejected: its free licence forbids use in tools that compete with Webflow.
- Static HTML is the final state; JavaScript rewinds and plays it when it scrolls into view. Replay buttons and tab switches restart a play, superseding the previous one.
- A step that waits for its turn is grey, not faded: faded text has too little contrast.
- Under reduced motion nothing animates and Replay buttons are hidden.
- The lifecycle shows the flow of `dota concept show`. Its marks tell the same three kinds of command apart, by shape as well as colour.
- The lifecycle component takes its flow as a property, so a new flow is new data. Where it has no room for three columns it stacks the cards and draws only the wires between neighbours.
- Below 760px the wiring diagram becomes an `ls -l` listing.

## Stack

- Astro 7, static output. Shiki (through Astro's `<Code>`) highlights code with a CSS-variables theme.
- Libraries over hand-written code: Motion, d3-shape, culori, marked, shell-quote, astro-seo, astro-icon, satori, sharp, @astrojs/sitemap, astro-robots-txt.
- bun unit tests, Prettier, `astro check`, Cypress with cypress-axe, GitHub Actions CI.
- Vercel builds `main` on every push; pull requests get preview deployments.
