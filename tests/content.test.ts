import { describe, expect, test } from "bun:test";
import { installSteps } from "../src/data/installSteps";
import { pipelineStages } from "../src/data/pipeline";
import { commands } from "../src/data/commands";
import { family } from "../src/data/family";
import { navigation } from "../src/data/site";
import { machines, machineResults } from "../src/data/machines";
import { configurationBlocks } from "../src/data/configuration";

describe("site content", () => {
  test("the pipeline has a stage for the profile and one per install step, in order", () => {
    expect(pipelineStages.map((stage) => stage.step)).toEqual([0, 1, 2, 3, 4]);
    expect(pipelineStages.slice(1).map((stage) => stage.title)).toEqual(
      installSteps.map((step) => step.verb),
    );
  });

  test("every command starts with the executable", () => {
    for (const row of commands) expect(row.command).toStartWith("dota ");
  });

  test("exactly one gem in the family is this site's", () => {
    expect(family.filter((gem) => gem.current)).toHaveLength(1);
  });

  test("navigation points at in-page anchors", () => {
    for (const item of navigation) expect(item.href).toStartWith("#");
  });

  test("the machines diagram has machines and results to show", () => {
    expect(machines.length).toBeGreaterThan(1);
    expect(machineResults.length).toBeGreaterThan(0);
  });

  test("the configuration extract starts with sources:", () => {
    expect(configurationBlocks[0].code).toEqual(["sources:"]);
  });
});
