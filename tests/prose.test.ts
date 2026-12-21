import { describe, expect, test } from "bun:test";
import { inlineMarkdown } from "../src/lib/prose";

describe("inlineMarkdown", () => {
  test("turns backticks into code elements", () => {
    expect(inlineMarkdown("run `dota list`")).toBe("run <code>dota list</code>");
  });

  test("escapes angle brackets inside code", () => {
    expect(inlineMarkdown("`<name>.backup`")).toBe("<code>&lt;name&gt;.backup</code>");
  });
});
