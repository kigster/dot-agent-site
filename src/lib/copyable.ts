import { parse } from "shell-quote";

/**
 * The commands in a shell snippet, ready to paste: blank lines and comments
 * dropped. `shell-quote` finds where a comment starts, so a `#` inside quotes
 * or `${…}` stays part of the command.
 */
export function copyableCommands(snippet: string): string {
  return snippet
    .split("\n")
    .map(withoutComment)
    .filter((line) => line !== "")
    .join("\n");
}

function withoutComment(line: string): string {
  const commentEntry = parse(line, (name) => `$${name}`).find(
    (entry): entry is { comment: string } => typeof entry === "object" && "comment" in entry,
  );
  if (!commentEntry) return line.trimEnd();
  const marker = `#${commentEntry.comment}`;
  return line.slice(0, line.lastIndexOf(marker)).trimEnd();
}
