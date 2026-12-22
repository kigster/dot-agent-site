import { describe, expect, test } from "bun:test";
import { inlineMarkdown } from "../src/lib/prose";

describe("inlineMarkdown", () => {
  test("turns backticks into code elements", () => {
    expect(inlineMarkdown("run `dota list`")).toBe('run <code class="unbroken">dota list</code>');
  });

  test("escapes angle brackets inside code", () => {
    expect(inlineMarkdown("`<name>.backup`")).toBe(
      '<code class="unbroken">&lt;name&gt;.backup</code>',
    );
  });

  test("lets only code longer than a flag break across lines", () => {
    expect(inlineMarkdown("`--reset-my-environment`")).toContain("unbroken");
    expect(inlineMarkdown("`~/.config/dot-agent/profile`")).not.toContain("unbroken");
  });
});
