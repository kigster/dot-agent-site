import { createCssVariablesTheme } from "shiki";

/**
 * A Shiki theme whose colours are CSS custom properties (`--code-*`), so
 * code blocks follow the site's palette, set in src/styles/global.css.
 */
export const codeTheme = createCssVariablesTheme({
  name: "dota-gent",
  variablePrefix: "--code-",
  variableDefaults: {},
  fontStyle: true,
});
