import { describe, expect, test } from "bun:test";
import { wcagContrast } from "culori";
import {
  darkTheme,
  lightTheme,
  paletteColours,
  reviewLabels,
  textPairs,
  themesAsCss,
} from "../src/data/tokens";

describe.each([
  ["dark", darkTheme],
  ["light", lightTheme],
])("the %s theme", (_name, theme) => {
  test.each(textPairs)("$foreground on $background reaches $minimum:1", (pair) => {
    const ratio = wcagContrast(theme[pair.foreground], theme[pair.background]);
    expect(ratio).toBeGreaterThanOrEqual(pair.minimum);
  });
});

describe("the dark theme", () => {
  test("uses the darkest palette colour as the page background", () => {
    expect(darkTheme.bg).toBe("#171714");
  });
});

describe("themesAsCss", () => {
  const css = themesAsCss();

  test("defines dark as the default and light for a light system preference", () => {
    expect(css).toContain(':root, :root[data-theme="dark"]');
    expect(css).toContain("@media (prefers-color-scheme: light)");
    expect(css).toContain(':root[data-theme="light"]');
  });

  test("writes every token as a kebab-case custom property", () => {
    expect(css).toContain("--bg-raised: #22221E;");
    expect(css).toContain("--accent-text: #6A3E26;");
  });
});

describe("palette coverage", () => {
  test.each([
    ["dark", darkTheme, paletteColours.dark],
    ["light", lightTheme, paletteColours.light],
  ] as const)("the %s theme uses every colour of its palette", (_name, theme, colours) => {
    const used = new Set(Object.values(theme).map((hex) => hex.toUpperCase()));
    for (const colour of colours) expect(used).toContain(colour);
  });

  test("tones are written as --tone-1 and --on-tone-1", () => {
    expect(themesAsCss()).toContain("--tone-1: #C0CDA4;");
    expect(themesAsCss()).toContain("--on-tone-1: #171714;");
  });
});

test.each(Object.entries(reviewLabels))("the label %s can be read", (_name, { fill, text }) => {
  expect(wcagContrast(text, fill)).toBeGreaterThanOrEqual(4.5);
});
