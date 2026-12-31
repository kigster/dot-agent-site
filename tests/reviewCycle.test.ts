import { expect, test } from "bun:test";
import { cycleBeside, cycleStart, cycleVerdicts } from "../src/data/reviewCycle";
import { reviewLabels } from "../src/data/tokens";

test("the review cycle shows every label once", () => {
  const drawn = [cycleStart, ...cycleVerdicts].flatMap(({ steps }) =>
    steps.flatMap((step) => ("labels" in step ? [...step.labels] : [])),
  );
  const shown = [...drawn, ...cycleBeside.map(({ label }) => label)];
  expect(shown.sort()).toEqual(Object.keys(reviewLabels).sort() as typeof shown);
});
