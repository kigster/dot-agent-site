import { marked } from "marked";

/**
 * Renders one line of the site's own copy, where `backticks` mark code, as
 * inline HTML. Input is trusted content from src/data, never user input.
 */
export function inlineMarkdown(prose: string): string {
  return marked.parseInline(prose, { async: false });
}
