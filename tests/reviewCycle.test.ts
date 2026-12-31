import { expect, test } from "bun:test";
import { cycleBeside, cycleStart, cycleVerdicts } from "../src/data/reviewCycle";
import { reviewLabels } from "../src/data/tokens";

test("the review cycle shows every label once", () => {
  const drawn = [cycleStart, ...cycleVerdicts].flatMap(({ steps }) =>
    steps.flatMap((step) => (step.labels ? [...step.labels] : [])),
  );
  const shown = [...drawn, ...cycleBeside.map(({ label }) => label)];
  expect(shown.sort()).toEqual(Object.keys(reviewLabels).sort() as typeof shown);
});

test("each verdict leads where it should", () => {
  const [open, blocked] = cycleVerdicts.map(({ steps }) =>
    steps.flatMap(({ labels }) => labels ?? []),
  );
  expect(open).toEqual(["review-approved", "review-passed", "completed"]);
  expect(blocked).toEqual(["review-rejected", "review-addressed"]);
});
