import { execFileSync } from "node:child_process";

type RunGit = (...args: string[]) => string;

const runGit: RunGit = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

/**
 * The time of the last commit that changed any of the paths, or undefined when
 * git cannot tell. In a shallow clone the oldest commit appears to add every
 * file, so its date would be a guess: no date is better than a wrong one.
 */
export function lastModified(paths: readonly string[], git: RunGit = runGit): string | undefined {
  try {
    const [date, parents] = git("log", "-1", "--format=%cI%n%P", "--", ...paths).split("\n");
    if (!date) return undefined;
    const isShallow = git("rev-parse", "--is-shallow-repository") === "true";
    return isShallow && !parents ? undefined : date;
  } catch {
    return undefined;
  }
}
