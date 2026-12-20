import { describe, expect, test } from "bun:test";
import { copyableCommands } from "../src/lib/copyable";

describe("copyableCommands", () => {
  test("drops comments and blank lines", () => {
    const snippet = "gem install dot-agent      # Ruby 4.0 or newer\n\ndota install   # do it";
    expect(copyableCommands(snippet)).toBe("gem install dot-agent\ndota install");
  });

  test("keeps a # that belongs to a parameter expansion", () => {
    const line = 'git clone repo "${XDG_CONFIG_HOME:-$HOME/.config}/dot-agent/profile"';
    expect(copyableCommands(line)).toBe(line);
  });

  test("keeps a # inside quotes", () => {
    expect(copyableCommands('echo "#not a comment"')).toBe('echo "#not a comment"');
  });

  test("drops a line that is only a comment", () => {
    expect(copyableCommands("# heading\ndota list")).toBe("dota list");
  });
});
