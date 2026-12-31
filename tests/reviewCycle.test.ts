import { expect, test } from "bun:test";
import { slashCommands } from "../src/data/commands";
import { cycleBeside, cycleRun, cycleStart, cycleVerdicts } from "../src/data/reviewCycle";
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
  expect(open).toEqual(["review-approved", "review-passed", "merged"]);
  expect(blocked).toEqual(["review-rejected", "review-addressed"]);
});

test("the page says what to type before it shows the labels that come of it", () => {
  const [typed, step, script] = cycleRun;
  expect(typed.command).toStartWith("/github-complete ");
  expect(slashCommands.commands.some(({ command }) => command.startsWith("/github-complete"))).toBe(
    true,
  );
  expect(step.action).toContain("one state further");
  expect(script.command).toContain("pr-review-labels");
});
