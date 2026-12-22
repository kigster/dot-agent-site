export interface CommandLine {
  command: string;
  /** What the comment after it says. */
  comment?: string;
}

/** Splits `dota install   # do it` into the command and its comment; blank lines go. */
export const commandLines = (lines: readonly string[]): CommandLine[] =>
  lines
    .filter((line) => line.trim())
    .map((line) => {
      const [, command, comment] = line.match(/^(.*?)(?:\s+# (.*))?$/)!;
      return comment ? { command, comment } : { command };
    });
