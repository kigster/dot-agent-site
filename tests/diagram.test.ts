import { describe, expect, test } from "bun:test";
import { convergingLinks } from "../src/lib/diagram";

describe("convergingLinks", () => {
  const geometry = convergingLinks(6, 56, 128);

  test("is as tall as its rows", () => {
    expect(geometry.height).toBe(336);
    expect(geometry.targetY).toBe(168);
  });

  test("draws one path per row, from the row's middle to the shared target", () => {
    expect(geometry.paths).toHaveLength(6);
    expect(geometry.paths[0]).toStartWith("M0,28");
    expect(geometry.paths[5]).toStartWith("M0,308");
    for (const path of geometry.paths) expect(path).toEndWith("128,168");
  });

  test("rejects an empty or degenerate diagram", () => {
    expect(() => convergingLinks(0, 56, 128)).toThrow(/at least one row/);
    expect(() => convergingLinks(2, 0, 128)).toThrow(/positive/);
    expect(() => convergingLinks(2, 56, -1)).toThrow(/positive/);
  });
});
