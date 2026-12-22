import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { installSteps } from "../src/data/installSteps";
import { pipelineStages } from "../src/data/pipeline";
import { breakingChanges, commandGroups } from "../src/data/commands";
import { lifecycle } from "../src/data/lifecycle";
import { family } from "../src/data/family";
import { hero, navigation } from "../src/data/site";
import { machineCommands, machines, machineResults } from "../src/data/machines";
import { walkthroughs } from "../src/data/gettingStarted";
import { hookAgents } from "../src/data/hooks";
import { startingConfigurations } from "../src/data/startingConfigurations";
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

  /** `dota local clone REPO` becomes `dota local clone`: the words before any argument or flag. */
  const nameOf = (command: string) => command.match(/^dota(?: [a-z]+)*/)![0];

  test("every dota command shown in a walkthrough is in the command list", () => {
    const known = commandGroups.flatMap((group) =>
      group.commands.map((row) => nameOf(row.command)),
    );
    const shown = [
      ...hero.steps.map((step) => step.command),
      ...machineCommands,
      ...walkthroughs.flatMap((walkthrough) => walkthrough.lines),
      ...lifecycle.cards.flatMap((card) => card.steps.map((step) => step.command)),
    ].flatMap((text) => text.match(/^dota .*/gm) ?? []);
    expect(shown.length).toBeGreaterThan(0);
    for (const command of shown)
      expect(known.some((name) => `${command} `.startsWith(`${name} `))).toBe(true);
  });

  test("dota local clone is always given a git address, never a bare name", () => {
    const text = JSON.stringify([hero, machineCommands, walkthroughs, lifecycle]);
    const addresses = [...text.matchAll(/dota local clone (?:\\\\\\n\s*)?([^\s"\\]+)/g)].map(
      (match) => match[1],
    );
    expect(addresses.length).toBe(4);
    for (const address of addresses) expect(address).toStartWith("git@");
  });

  test("each starting configuration and each hook agent is named once", () => {
    for (const names of [
      startingConfigurations.map((configuration) => configuration.flow),
      hookAgents.map((agent) => agent.term),
    ])
      expect(new Set<string>(names).size).toBe(names.length);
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

describe("what a destructive command says", () => {
  const purge = lifecycle.cards.find((card) => card.place === "purge")!;

  test("purge lists first, offers a backup, then warns that it deletes", () => {
    const [list, remove] = purge.steps;
    expect(list.command).toEndWith(" -n");
    expect(remove.command).toContain("--backup");
    expect(purge.warning!.text).toContain("deletes them for good");
    expect(purge.warning!.items.length).toBeGreaterThan(0);
  });
});

describe("names the gem dropped", () => {
  const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((path) => /\.(astro|ts)$/.test(path))
    .map((path) => readFileSync(`src/${path}`, "utf8").replace(breakingChanges, ""));

  test.each(["dota generate", "dota checkout", "--flow custom"])("%s is gone", (name) => {
    for (const source of sources) expect(source).not.toContain(name);
  });
});
