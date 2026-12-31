/**
 * Colour tokens for both themes. Palette colours come from two Coolors
 * palettes; colours marked "derived" are darker or lighter shades of those
 * hues, added where a palette colour fails WCAG AA as text.
 *
 * Dark:  https://coolors.co/palette/171714-22221e-393a32-ffb87d-ffd278
 * Light: https://coolors.co/palette/cb997e-ddbea9-ffe8d6-b7b7a4-a5a58d-6b705c
 *
 * The base layout turns these into CSS custom properties; tests/contrast.test.ts
 * checks every text pairing.
 */
export interface Theme {
  /** Page background. */
  bg: string;
  /** Code panels and raised surfaces. */
  bgRaised: string;
  /** Chips, the diagram target, active tabs. Only `text` sits on it. */
  surface: string;
  /** Rules and borders. */
  rule: string;
  text: string;
  textMuted: string;
  /** Wires, button fills, accent borders. Graphics, not text. */
  accent: string;
  /** Accent-coloured text and links. */
  accentText: string;
  /** Moving packets and active states. */
  highlight: string;
  /** Text on an `accent` fill. */
  onAccent: string;
  /** Secondary graphic colour: rejected items, idle wires. */
  muted: string;
  /** Alternate section background. */
  band: string;
  /** Four fills that colour-code steps, sources, machines and gems, and the text on each. */
  tone1: string;
  onTone1: string;
  tone2: string;
  onTone2: string;
  tone3: string;
  onTone3: string;
  tone4: string;
  onTone4: string;
  /** The footer band. */
  footer: string;
  onFooter: string;
  /** The instruction-file boxes in the hero diagram, their text and their secondary text. */
  node: string;
  onNode: string;
  onNodeMuted: string;
  /** The private-profile box above the hero's target, and its text. */
  profileNode: string;
  onProfileNode: string;
  /** The fixed navigation bar (drawn at 90% opacity), its text, and its hover colour. */
  nav: string;
  onNav: string;
  navHover: string;
  /** Text on a hovered navigation pill. */
  onNavHover: string;
  /** The last line of the hero headline ("Everywhere."): large text only. */
  headlineAccent: string;
}

export const darkTheme: Theme = {
  bg: "#171714",
  bgRaised: "#22221E",
  surface: "#393A32",
  rule: "#393A32",
  text: "#FBF4E7", // derived
  textMuted: "#CDC8BB", // derived
  accent: "#FFB87D",
  accentText: "#FFB87D",
  highlight: "#FFD278",
  onAccent: "#171714",
  muted: "#393A32",
  band: "#22221E",
  tone1: "#C0CDA4", // derived: sage
  onTone1: "#171714",
  tone2: "#FFB87D",
  onTone2: "#171714",
  tone3: "#EF9868", // derived: orange from #FFB87D
  onTone3: "#171714",
  tone4: "#393A32",
  onTone4: "#FBF4E7", // derived
  footer: "#FFD278",
  onFooter: "#171714",
  node: "#EF9868", // derived: orange from #FFB87D
  onNode: "#171714",
  onNodeMuted: "#171714",
  profileNode: "#C0CDA4", // derived: sage, as tone1
  onProfileNode: "#171714",
  nav: "#11110F", // derived: darker than the page
  onNav: "#FBF4E7", // derived
  navHover: "#FFD278",
  onNavHover: "#171714",
  headlineAccent: "#FFD278",
};

export const lightTheme: Theme = {
  bg: "#FFE8D6",
  bgRaised: "#FFF3E8", // derived
  surface: "#DDBEA9",
  rule: "#B7B7A4",
  text: "#2B2D24", // derived
  textMuted: "#4E5243", // derived
  accent: "#CB997E",
  accentText: "#6A3E26", // derived
  highlight: "#6B705C",
  onAccent: "#2B2D24", // derived
  muted: "#A5A58D",
  band: "#DDBEA9",
  tone1: "#CB997E",
  onTone1: "#2B2D24", // derived
  tone2: "#A5A58D",
  onTone2: "#2B2D24", // derived
  tone3: "#6B705C",
  onTone3: "#FFFFFF",
  tone4: "#B7B7A4",
  onTone4: "#2B2D24", // derived
  footer: "#6B705C",
  onFooter: "#FFFFFF",
  node: "#FFF3E8", // derived
  onNode: "#2B2D24", // derived
  onNodeMuted: "#4E5243", // derived
  profileNode: "#CB997E", // as tone1
  onProfileNode: "#2B2D24", // derived
  nav: "#2B2D24", // derived: darker than the page
  onNav: "#FFF3E8", // derived
  navHover: "#FFD278", // the dark palette's yellow
  onNavHover: "#2B2D24", // derived
  headlineAccent: "#2B2D24", // as text
};

export type ThemeToken = keyof Theme;

/** Text and background pairs each theme uses, with the ratio each must reach. */
export const textPairs: Array<{ foreground: ThemeToken; background: ThemeToken; minimum: number }> =
  [
    { foreground: "text", background: "bg", minimum: 4.5 },
    { foreground: "text", background: "bgRaised", minimum: 4.5 },
    { foreground: "text", background: "surface", minimum: 4.5 },
    { foreground: "textMuted", background: "bg", minimum: 4.5 },
    { foreground: "textMuted", background: "bgRaised", minimum: 4.5 },
    { foreground: "textMuted", background: "surface", minimum: 4.5 },
    { foreground: "accentText", background: "bg", minimum: 4.5 },
    { foreground: "accentText", background: "bgRaised", minimum: 4.5 },
    { foreground: "onAccent", background: "accent", minimum: 4.5 },
    { foreground: "highlight", background: "bg", minimum: 3 },
    { foreground: "highlight", background: "bgRaised", minimum: 4.5 },
    { foreground: "text", background: "band", minimum: 4.5 },
    { foreground: "textMuted", background: "band", minimum: 4.5 },
    { foreground: "accentText", background: "band", minimum: 4.5 },
    { foreground: "onTone1", background: "tone1", minimum: 4.5 },
    { foreground: "onTone2", background: "tone2", minimum: 4.5 },
    { foreground: "onTone3", background: "tone3", minimum: 4.5 },
    { foreground: "onTone4", background: "tone4", minimum: 4.5 },
    { foreground: "onFooter", background: "footer", minimum: 4.5 },
    { foreground: "onNode", background: "node", minimum: 4.5 },
    { foreground: "onNodeMuted", background: "node", minimum: 4.5 },
    { foreground: "onProfileNode", background: "profileNode", minimum: 4.5 },
    { foreground: "onNav", background: "nav", minimum: 4.5 },
    { foreground: "navHover", background: "nav", minimum: 4.5 },
    { foreground: "onNavHover", background: "navHover", minimum: 4.5 },
    { foreground: "headlineAccent", background: "bg", minimum: 3 },
  ];

/** Every colour of both Coolors palettes; tests check that each theme uses all of them. */
export const paletteColours = {
  dark: ["#171714", "#22221E", "#393A32", "#FFB87D", "#FFD278"],
  light: ["#CB997E", "#DDBEA9", "#FFE8D6", "#B7B7A4", "#A5A58D", "#6B705C"],
} as const;

/** `onTone1` becomes `on-tone-1`, `bgRaised` becomes `bg-raised`. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/(\d)/g, "-$1");
}

function declarations(theme: Theme): string {
  return Object.entries(theme)
    .map(([name, hex]) => `--${kebab(name)}: ${hex};`)
    .join(" ");
}

/**
 * Both themes as CSS. Dark is the default; light applies when the system
 * prefers it, unless the visitor picked a theme (`data-theme` on <html>).
 */
export function themesAsCss(): string {
  return [
    `:root, :root[data-theme="dark"] { color-scheme: dark; ${declarations(darkTheme)} }`,
    `@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) { color-scheme: light; ${declarations(lightTheme)} } }`,
    `:root[data-theme="light"] { color-scheme: light; ${declarations(lightTheme)} }`,
  ].join("\n");
}

/**
 * The labels of the review cycle, in the colours GitHub shows them in, the
 * same in both themes. The fills are the gem's, not the palettes'.
 * `pr-review-labels` sets every one of them.
 */
export const reviewLabels = {
  "review-in-progress": { fill: "#FFBE20", text: "#171714" },
  "review-approved": { fill: "#0E8A16", text: "#FFFFFF" },
  "review-passed": { fill: "#E8E890", text: "#171714" },
  "review-rejected": { fill: "#B60205", text: "#FFFFFF" },
  "review-addressed": { fill: "#A2FF02", text: "#171714" },
  completed: { fill: "#00FF00", text: "#171714" },
  merged: { fill: "#8250DF", text: "#FFFFFF" },
  "review-opsec-ok": { fill: "#0E8A16", text: "#FFFFFF" },
  "review-opsec-issue": { fill: "#FF9050", text: "#171714" },
  "low-risk-ai-mergeable": { fill: "#C2E0C6", text: "#171714" },
  "human-should-merge-this": { fill: "#C2E0C6", text: "#171714" },
} as const;

export type ReviewLabel = keyof typeof reviewLabels;
