import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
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

/**
 * The files a page's content comes from: its own, and the components and data
 * it imports. The frame around it (the layouts) does not date it.
 */
export function pageSources(path: string, root = "src"): string[] {
  const name = path.replace(/^\/|\/$/g, "") || "index";
  const start = [`${root}/pages/${name}.astro`, `${root}/pages/${name}/index.astro`].find(
    existsSync,
  );
  const found = new Set<string>();
  const visit = (file: string) => {
    if (found.has(file)) return;
    found.add(file);
    for (const [, target] of readFileSync(file, "utf8").matchAll(/from "(\.[^"]+)"/g)) {
      const next = join(dirname(file), target);
      const source = [next, `${next}.ts`].find(
        (candidate) => /\.(astro|ts)$/.test(candidate) && existsSync(candidate),
      );
      if (source && /\/(components|data)\//.test(source)) visit(source);
    }
  };
  if (start) visit(start);
  return [...found];
}
