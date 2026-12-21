import { posix } from "node:path";

/**
 * The relative target a symlink at `linkPath` needs to reach `targetPath`,
 * as `ls -l` prints it. Both paths are home-relative (`~/…`).
 */
export function relativeSymlinkTarget(linkPath: string, targetPath: string): string {
  const linkDirectory = posix.dirname(expandHome(linkPath));
  return posix.relative(linkDirectory, expandHome(targetPath));
}

function expandHome(homeRelativePath: string): string {
  if (!homeRelativePath.startsWith("~/")) {
    throw new Error(`expected a path under ~/, got: ${homeRelativePath}`);
  }
  return posix.join("/home", homeRelativePath.slice(2));
}
