import { describe, expect, test } from "bun:test";
import { skyOf } from "../src/lib/cosmos";

describe("the flight through the stars", () => {
  const flight = { stars: 120, colours: 3, passage: 40, seed: 7 };
  const sky = skyOf(flight);
  const away = ({ x, y }: { x: number; y: number }) => Math.hypot(x, y);

  test("shows as many stars as asked for, each faint, small and of a known colour", () => {
    expect(sky(0)).toHaveLength(120);
    for (const { light, radius, colour } of [0, 13.7, 1e9].flatMap(sky)) {
      expect(light).toBeWithin(0, 1.0001);
      expect(radius).toBeWithin(0.1, 2.3);
      expect([0, 1, 2]).toContain(colour);
    }
  });

  test("brings every star outwards and nearer, unless it starts again far away", () => {
    const before = sky(100);
    const after = sky(100.5);
    const outwards = after.filter((star, i) => away(star) > away(before[i]));
    expect(outwards.length).toBeGreaterThan(115);
    after.forEach((star, i) => {
      if (away(star) > away(before[i]))
        expect(star.radius).toBeGreaterThanOrEqual(before[i].radius);
      else expect(star.light).toBeLessThan(0.1);
    });
  });

  test("depends on the time alone, so the next page goes on where this one was", () => {
    expect(skyOf(flight)(1234.5)).toEqual(sky(1234.5));
    expect(skyOf({ ...flight, seed: 8 })(1234.5)).not.toEqual(sky(1234.5));
  });

  test("refuses a flight without stars, colours or time", () => {
    for (const missing of [{ stars: 0 }, { colours: 0 }, { passage: 0 }])
      expect(() => skyOf({ ...flight, ...missing })).toThrow();
  });
});
