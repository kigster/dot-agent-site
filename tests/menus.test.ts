import { describe, expect, test } from "bun:test";
import { commandLines } from "../src/lib/commandLines";
import { nextFocus } from "../src/scripts/menus";

describe("the arrow keys in a menu", () => {
  test("move by one and go round", () => {
    expect(nextFocus("ArrowDown", 0, 3)).toBe(1);
    expect(nextFocus("ArrowDown", 2, 3)).toBe(0);
    expect(nextFocus("ArrowUp", 0, 3)).toBe(2);
  });

  test("jump to the ends", () => {
    expect(nextFocus("Home", 2, 3)).toBe(0);
    expect(nextFocus("End", 0, 3)).toBe(2);
  });

  test("leave other keys alone", () => {
    expect(nextFocus("Tab", 0, 3)).toBeUndefined();
    expect(nextFocus("Escape", 0, 3)).toBeUndefined();
  });
});

describe("commandLines", () => {
  test("puts a comment beside its command and drops blank lines", () => {
    expect(commandLines(["dota install     # do it, once", "", "dota local push"])).toEqual([
      { command: "dota install", comment: "do it, once" },
      { command: "dota local push" },
    ]);
  });
});
