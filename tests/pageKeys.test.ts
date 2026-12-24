import { describe, expect, test } from "bun:test";
import { pageFor } from "../src/scripts/pageKeys";

const press = (key: string, held: Partial<Parameters<typeof pageFor>[0]> = {}) => ({
  key,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  repeat: false,
  defaultPrevented: false,
  ...held,
});

describe("arrow keys between pages", () => {
  test("left is the previous page and right the next", () => {
    expect(pageFor(press("ArrowLeft"))).toBe("prev");
    expect(pageFor(press("ArrowRight"))).toBe("next");
    expect(pageFor(press("ArrowDown"))).toBeUndefined();
  });

  test.each(["altKey", "ctrlKey", "metaKey", "shiftKey", "repeat", "defaultPrevented"] as const)(
    "nothing happens with %s",
    (held) => {
      expect(pageFor(press("ArrowRight", { [held]: true }))).toBeUndefined();
    },
  );
});
