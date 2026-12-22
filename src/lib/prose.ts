import { Marked } from "marked";

/** Longer code, such as a path, may break; a flag never splits at its hyphens. */
const LONGEST_UNBROKEN_CODE = 24;

const marked = new Marked({
  renderer: {
    codespan({ text }) {
      const escaped = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return text.length <= LONGEST_UNBROKEN_CODE
        ? `<code class="unbroken">${escaped}</code>`
        : `<code>${escaped}</code>`;
    },
  },
});

/**
 * Renders one line of the site's own copy, where `backticks` mark code, as
 * inline HTML. Input is trusted content from src/data, never user input.
 */
export function inlineMarkdown(prose: string): string {
  return marked.parseInline(prose, { async: false });
}
