/**
 * Runs a source's `include_skills` / `exclude_skills` filters the way
 * dot-agent describes them: Ruby regular expressions matched against each
 * skill name. Ruby's `\A` and `\z` anchors become `^` and `$` in JavaScript.
 */

export interface SkillFilters {
  include?: string;
  exclude?: string;
}

export interface FilterOutcome {
  name: string;
  kept: boolean;
  /** Which filter decided: the include that matched, the exclude that matched, or neither. */
  reason: "included" | "not-included" | "excluded" | "kept-by-default";
  /** Index of the regex alternative that matched, for highlighting. -1 when none. */
  alternativeIndex: number;
}

export interface RegexPart {
  text: string;
  /** Position among the alternatives, or null for the fixed prefix and suffix. */
  alternativeIndex: number | null;
}

/** `/\A(rspec|activerecord)\z/` to a JavaScript RegExp. */
export function rubyRegexToJs(rubyLiteral: string): RegExp {
  return new RegExp(rubyPatternToJs(stripSlashes(rubyLiteral)));
}

function rubyPatternToJs(pattern: string): string {
  return pattern.replaceAll("\\A", "^").replaceAll("\\z", "$").replaceAll("\\Z", "$");
}

function stripSlashes(rubyLiteral: string): string {
  const match = /^\/(.*)\/[a-z]*$/s.exec(rubyLiteral.trim());
  if (!match) throw new Error(`expected a /regex/ literal, got: ${rubyLiteral}`);
  return match[1];
}

/**
 * Splits a literal with one top-level group into prefix, alternatives and
 * suffix, so a diagram can light up the alternative a name matched. A literal
 * without a group is a single alternative.
 */
export function regexParts(rubyLiteral: string): RegexPart[] {
  const literal = rubyLiteral.trim();
  const open = literal.indexOf("(");
  const close = literal.lastIndexOf(")");
  if (open === -1 || close < open) return [{ text: literal, alternativeIndex: 0 }];

  const parts: RegexPart[] = [{ text: literal.slice(0, open + 1), alternativeIndex: null }];
  literal
    .slice(open + 1, close)
    .split("|")
    .forEach((alternative, index) => {
      if (index > 0) parts.push({ text: "|", alternativeIndex: null });
      parts.push({ text: alternative, alternativeIndex: index });
    });
  parts.push({ text: literal.slice(close), alternativeIndex: null });
  return parts;
}

/**
 * The parts in the pieces a line may break between: each alternative with the
 * `|` before it, the first with what opens the pattern, the last with what
 * closes it. No line then starts or ends with a mark that stands alone.
 */
export function regexPieces(parts: readonly RegexPart[]): RegexPart[][] {
  const pieces: RegexPart[][] = [[]];
  for (const part of parts) {
    if (part.text === "|") pieces.push([]);
    pieces.at(-1)!.push(part);
  }
  return pieces;
}

/** The index of the first alternative of `rubyLiteral` that matches `name`, or -1. */
export function matchingAlternative(rubyLiteral: string, name: string): number {
  const parts = regexParts(rubyLiteral);
  const grouped = parts.length > 1;
  const alternatives = parts.filter((part) => part.alternativeIndex !== null);
  const anchoredAtStart = stripSlashes(rubyLiteral).startsWith("\\A");
  const found = alternatives.find((part) => {
    const body = grouped ? part.text : stripSlashes(part.text);
    const pattern = rubyPatternToJs(body).replace(/^\^/, "");
    return new RegExp(`${anchoredAtStart ? "^" : ""}(?:${pattern})`).test(name);
  });
  return found?.alternativeIndex ?? -1;
}

export function filterSkills(names: readonly string[], filters: SkillFilters): FilterOutcome[] {
  const include = filters.include ? rubyRegexToJs(filters.include) : null;
  const exclude = filters.exclude ? rubyRegexToJs(filters.exclude) : null;

  return names.map((name) => {
    if (include && !include.test(name)) {
      return { name, kept: false, reason: "not-included", alternativeIndex: -1 };
    }
    if (exclude?.test(name)) {
      const alternativeIndex = matchingAlternative(filters.exclude ?? "", name);
      return { name, kept: false, reason: "excluded", alternativeIndex };
    }
    if (include) {
      const alternativeIndex = matchingAlternative(filters.include ?? "", name);
      return { name, kept: true, reason: "included", alternativeIndex };
    }
    return { name, kept: true, reason: "kept-by-default", alternativeIndex: -1 };
  });
}
