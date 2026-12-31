# Decisions on the dota.gent site design

The site markets and documents the `dot-agent` gem (executable `dota`).

## Content

- The gem's [README](https://github.com/kigster/dot-agent#readme) and command code on `main` are the source of truth. The site describes dota 1.3.0, and only what is on `main`.
- A command that deletes what dota did not install says so where it is shown: the listing first, then the backup, then the warning.
- The home page makes four promises: the same install every time, the best skills for each stack, a private repo that is yours, and any machine after that. It claims pinned commits for skill repositories only: what an installer fetches has none.
- The gem links skills and plugins into `~/.claude`, and into the other agents' folders their `AGENTS.md` and its own skills. The film says so in its caption, since those agents read `~/.agents/skills` by themselves. Hooks are never links: they go into each agent's settings through `dota hooks`.
- The line of sources on the home page names only the repositories in the gem's shipped configurations, each with the skills picked from it by name. A configuration that takes everything a source has, as Complete does, adds none to the line.
- The site is live and describes a released version, so it carries no under-construction notice. A change that describes a new version is published only after that version is on rubygems.org, since the site says `gem install dot-agent`.
- The bundled skill names in the filter diagram are the gem's; the others are illustrative. The filters run for real at build time, and the longest is shortened from the README's.
- `dota local clone` is always shown with a git address: it does not accept the bare name `dota local generate` takes.
- The labels of the review cycle keep the colours GitHub shows them in, in both themes: a reader has to recognise them.
- The commands section uses the headings of `dota --help`. The `concept` commands, which have none there, come first under See how it fits together. The slash commands, which are not commands of `dota`, have a page of their own after them.

## Pages

- The site is separate pages, never one that scrolls. Each has one job, its own address and its own title, description, breadcrumb and sitemap entry. `src/data/pages.ts` lists them in reading order, and the menus, the previous and next links and the sitemap follow it.
- Every page fits a laptop screen, 1280×720 and 1440×900, without scrolling. A page that does not fit is shortened, laid out side by side, or split: stopping with dota and starting clean are two pages. Its text is not shrunk and nothing is hidden. Its height is a minimum, so it grows when a reader zooms in.
- On a phone a page may scroll, up to about two screens.
- The commands are divided by the groups of `dota --help`. The longest group takes two pages.
- A page is a coloured panel, which names it and says what it is about, beside the space that shows it. The panel has the colour of the page's menu, and the menu carries a square of that colour, so the colour tells where you are.
- The navigation bar is fixed. Its pills are 28px high, 44px for fingers. Why and Three gems are links; Your profile, Install, When to run what and Commands are dropdowns that open on a click. The bar at the end of a page leads to the previous and the next one. On a phone the bar folds into one menu.
- The dropdowns are the browser's own popovers, so Escape, a click elsewhere and the focus work without a script. In a menu, a small script moves with the up and down arrows.
- The left and right arrow keys follow the previous and next links at the bottom of a page. An arrow keeps its usual meaning when it has a modifier or is held down, in the filter tabs or a form field, while a menu is open, and where it can scroll or pan sideways, a zoomed page included.
- From page to page the old one fades out for 350ms while the new one fades in, and both bars stay still. It is the browser's cross-document view transition, without a client-side router. A browser that lacks it, and a visitor who asks for less motion, get a plain page load.
- Two things with something to say move on arrival, both on the home page: its film, and the line of sources below it. Every other page shows all it has to say at once, its diagram included. The stars behind every page say nothing.
- The home page has one button, to the installation guide: the first step. Beside the headline and the promises stands the film; the line of sources runs below them. The line is one to scroll by hand that also scrolls by itself: it stops under the pointer, under a finger, while a link in it has the focus, and at its Pause button. Under reduced motion, and without a script, only the hand moves it: then each source is there once, and the scrollbar shows.
- When something changes, `/everyday`, holds the later commands: the drawing, a Copy button on each card, and the warning about `dota refresh`. No other page repeats them.
- The home page sends the anchors of the one-page site (`/#commands`, `/#get-started`) to their pages.

## Address and search

- The main address is `https://dota.gent`. It is written once, as `site.url` in `src/data/site.ts`; canonical links, Open Graph tags, the sitemap, `robots.txt` and the structured data derive from it. No built file names `www` or a `*.vercel.app` address.
- `www.dota.gent` redirects to it. That is a domain setting in Vercel, not a rule in `vercel.json`, where it could loop with the setting.
- The `*.vercel.app` copies answer `X-Robots-Tag: noindex`. The 404 page is `noindex`, with no canonical link and no card.
- Search titles and descriptions live in `src/data/seo.ts`, apart from the visible words. Compact link previews show the title and about 25 characters of the description, so both start with the point.
- The structured data describes the website, the software (`SoftwareApplication`) and the author, with facts the page states. It has no price, rating or version. Google shows a rich result for software only with a rating, so none is expected.
- The sitemap dates each page by the last commit to it and to what it imports, and gives no date when a shallow clone hides it.
- `llms.txt` is a short map for coding agents. Search engines do not use it.

## Social card and icons

- One card, 1200×630, for every network: the headline set as a block, one line on what dota does, the install command, and a wire from it to each machine. It is dark, like the default theme.
- Several apps crop it to a centred square, so every word but two machine names stays inside that square. No network needs a separate square picture.
- The build draws it from `src/data/` with satori and sharp, as outlines, so its words cannot go stale. It stays under 300 kB: WhatsApp documents a limit of 600 kB, and older reports say 300.
- The card was at `/og/index.png` before; that address redirects to it for good, so links already shared keep their picture.
- The picture for the gem's GitHub repository is the same card at 1280×640, in `docs/social/`. A test fails when its words differ from the site's; `just github-card` redraws it, and the owner uploads it by hand.
- The icon is the square of the wordmark on the page's dark ground, drawn at build time from the colour tokens.

## Speed

- The styles are inside each page, so they do not delay its first paint.
- A page is fetched when a visitor points at its link, so the fade starts at once.
- The heading, body and code fonts are preloaded, so the page does not shift when they arrive.

## Audience and job

- Developers who run more than one coding agent on more than one machine.
- One job: show that one profile sets up every agent on every machine, then get the reader to `gem install dot-agent`.

## Colour

- Dark theme: [171714-22221e-393a32-ffb87d-ffd278](https://coolors.co/palette/171714-22221e-393a32-ffb87d-ffd278). `#171714` is the page background.
- Light theme: [cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c](https://coolors.co/palette/cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c). `#FFE8D6` is the page background.
- Every palette colour is used, as solid fills: the site is meant to be colourful.
- Dark mode adds two derived colours: sage `#C0CDA4` and orange `#EF9868` (from `#FFB87D`). Both carry near-black text.
- Dark colour-coding tones, in order: sage, `#FFB87D`, orange, `#393A32`.
- The instruction files sit in rounded boxes, 10px apart, each centred on its wire: orange in dark mode, raised cream in light mode.
- Fills encode identity: tones 1–4 colour the four install steps (pipeline stage, numbered step), the three filter sources (tab, margin note, gate, installed chips), the three machines and the three gems. In the lifecycle, tones 1 and 2 are the first and the other machines, tone 3 is everyday use, and tone 4 is leaving and what is optional.
- The panels take tones 1 to 4, one for each menu; Why and Three gems take the footer's colour. The footer is a solid band (yellow in dark, olive in light).
- Where a palette colour fails WCAG AA as text, text uses a derived shade of the same hue (marked `derived` in `src/data/tokens.ts`).
- The navigation bar is darker than the page (near black in dark mode, `#2B2D24` in light). The pill of the current page or menu is filled yellow, `#FFD278`, with dark text; hovering a pill gives it a yellow border.
- The ground of every page is not flat: a slow flight through faint stars, over two soft clouds, in the theme's own colours. It is too faint to change the contrast of any text. Where each star is depends on the time alone, so the flight goes on from page to page. Under reduced motion it is one still sky.
- Dark is the default. The system preference picks light; a header toggle overrides and is remembered.

## Type

- Barlow Condensed 600 for headings, Bricolage Grotesque for body and navigation, IBM Plex Mono for code, all bundled from `@fontsource`.
- Bricolage Grotesque is modern with some character. The body is 500 and the navigation 600. It is set at 88% of its width, so it sits well beside the condensed headings and the pages keep fitting.
- The hero's headline is a block in one colour: each line is as large as it takes to fill the same width, as on the social card. No word has a colour of its own, and no label stands above it. The card keeps its yellow last line.
- 1.25 scale; every sentence is 16px or more, in diagrams, notes and warnings too, and code is 13.3px or more. Only the labels of the navigation bar and of buttons are smaller, at 14px, because the bar is meant to be small. A Cypress test measures every page; measure at most 68ch.

## Diagrams

| Diagram       | Page                      | Shows                                                                                                                                      |
| :------------ | :------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------- |
| Film          | `/`                       | A terminal in which one machine is set up and then another, and a map where an arrow appears whenever a command connects two places        |
| Wiring        | `/instructions`           | Every instruction file, each a relative symlink to `~/.agents/AGENTS.md`, with the private profile's AGENTS.md appended into it from above |
| Filtering     | `/skills`                 | Skill names running through `include_skills` / `exclude_skills`                                                                            |
| Installing    | `/install-steps`          | Profile → installs → assembles → copies → links                                                                                            |
| Every machine | `/machines`               | One profile checked out and installed on three machines                                                                                    |
| Lifecycle     | `/lifecycle`, `/everyday` | The private repository, the commands around it, and the push, clone and pull between them                                                  |
| Review cycle  | `/review-cycle`           | What you type in your agent, what it does and which script sets the label; then the labels, from the issue to the merge                    |

- Motion (MIT) drives them. GSAP was rejected: its free licence forbids use in tools that compete with Webflow.
- Static HTML is the final state, and it is what a visitor sees when the page opens, also after Back. A diagram plays only when the visitor presses Replay, so nobody waits for text. The film also plays by itself, once in a visit, when it comes into view: it is there to be seen moving. Every diagram that plays has that button, an icon with its name in a tooltip or for screen readers; the review cycle does not play.
- A play ends with the exact HTML it began from. A newer play, a tab switch or leaving the page ends it at once.
- A step that waits for its turn is grey, not faded: faded text has too little contrast.
- Under reduced motion nothing animates and Replay buttons are hidden.
- The lifecycle shows the flow of `dota concept show`. Its marks tell the same three kinds of command apart, by shape as well as colour.
- The lifecycle is drawn in two parts, setting up and every day. The cards without a wire (skills you already have, leaving, starting clean) are on their own pages. Where there is no room side by side the cards stack.
- The film takes about 47 seconds, so while it plays its button skips to the end. At rest its terminal holds every command that was typed and its map is whole.
- The film types what the gem's commands take and answers in the gem's words, shortened. Its choices are those of `dota configure`, and its filter runs for real at build time.
- One film serves every screen. On a phone its map has two columns, with your repository above what it feeds.
- Below 760px the wiring diagram becomes an `ls -l` listing.

## Stack

- Astro 7, static output. Shiki (through Astro's `<Code>`) highlights code with a CSS-variables theme.
- Libraries over hand-written code: Motion, d3-shape, culori, marked, shell-quote, astro-seo, astro-icon, satori, sharp, @astrojs/sitemap, astro-robots-txt.
- Every page is measured in WebKit and Firefox too (`just fit`), with 4px to spare: they break lines in other places than Chrome.
- bun unit tests, Prettier, `astro check`, Cypress with cypress-axe, GitHub Actions CI.
- Vercel builds `main` on every push; pull requests get preview deployments.
