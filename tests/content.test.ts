import { describe, expect, test } from "bun:test";
import { installSteps } from "../src/data/installSteps";
import { pipelineStages } from "../src/data/pipeline";
import { commandGroups } from "../src/data/commands";
import { lifecycle } from "../src/data/lifecycle";
import { family } from "../src/data/family";
import { hero, navigation } from "../src/data/site";
import { machineCommands, machines, machineResults } from "../src/data/machines";
import { firstMachine, keepCurrent, nextMachine } from "../src/data/gettingStarted";
import { configurationBlocks } from "../src/data/configuration";

describe("site content", () => {
  test("the pipeline has a stage for the profile and one per install step, in order", () => {
    expect(pipelineStages.map((stage) => stage.step)).toEqual([0, 1, 2, 3, 4]);
    expect(pipelineStages.slice(1).map((stage) => stage.title)).toEqual(
      installSteps.map((step) => step.verb),
    );
  });

  test("every command starts with the executable", () => {
    const rows = commandGroups.flatMap((group) => group.commands);
    for (const row of rows) expect(row.command).toStartWith("dota ");
    expect(new Set(rows.map((row) => row.command)).size).toBe(rows.length);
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

  test("every dota command shown in a walkthrough is in the command list", () => {
    const known = commandGroups.flatMap((group) =>
      group.commands.map((row) => row.command.split(" ")[1]),
    );
    const shown = [
      ...hero.steps.map((step) => step.command),
      ...machineCommands,
      ...firstMachine,
      ...nextMachine,
      ...keepCurrent,
      ...lifecycle.cards.flatMap((card) => card.steps.map((step) => step.command)),
    ].flatMap((text) => [...text.matchAll(/^dota (\S+)/gm)].map((match) => match[1]));
    expect(shown.length).toBeGreaterThan(0);
    for (const name of shown) expect(known).toContain(name);
  });

  test("dota checkout is always given a git address, never a bare name", () => {
    const text = JSON.stringify([hero, machineCommands, nextMachine, lifecycle]);
    const addresses = [...text.matchAll(/dota checkout (?:\\\\\\n\s*)?([^\s"\\]+)/g)].map(
      (match) => match[1],
    );
    expect(addresses.length).toBe(4);
    for (const address of addresses) expect(address).toStartWith("git@");
  });

  test("every lifecycle step says what it does", () => {
    for (const card of lifecycle.cards)
      for (const step of card.steps) expect(step.effect.trim()).not.toBe("");
  });

  test("every wire in the lifecycle leads to a card, and no card repeats a place", () => {
    const places = lifecycle.cards.map((card) => card.place);
    expect(new Set(places).size).toBe(places.length);
    for (const route of lifecycle.routes) expect(places).toContain(route.place);
  });
});
