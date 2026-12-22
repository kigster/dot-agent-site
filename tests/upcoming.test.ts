import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { breakingChanges, commandGroups, shippedCommandGroups } from "../src/data/commands";
import { shippedInstallSteps } from "../src/data/installSteps";
import { lifecycle, shippedCards } from "../src/data/lifecycle";
import {
  addCards,
  addCommands,
  latestSkillUpdates,
  replaceDetails,
  upcoming,
} from "../src/data/upcoming";

const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((path) => /\.(astro|ts)$/.test(path) && path !== "data/upcoming.ts")
  .map((path) => ({ path, text: readFileSync(`src/${path}`, "utf8") }));

const commands = upcoming.flatMap((change) => change.commands ?? []).map((row) => row.command);

describe("what the gem has not merged", () => {
  test("lives in upcoming.ts and nowhere else", () => {
    for (const command of commands)
      expect(sources.filter(({ text }) => text.includes(command)).map(({ path }) => path)).toEqual(
        [],
      );
  });

  test("is shown before the command that removes everything", () => {
    const names = commandGroups
      .find((group) => group.title === "Your private profile")!
      .commands.map((row) => row.command);
    expect(names.slice(-commands.length - 1)).toEqual([...commands, "dota local remove"]);
  });

  test("leaves every page when upcoming is empty", () => {
    expect(addCommands(shippedCommandGroups, [])).toEqual(shippedCommandGroups);
    expect(addCards(shippedCards, [])).toEqual(shippedCards);
    expect(replaceDetails(shippedInstallSteps, [])).toEqual([...shippedInstallSteps]);
    expect(latestSkillUpdates([])).toEqual([]);
  });

  test("replaces only details of steps that exist", () => {
    const verbs: string[] = shippedInstallSteps.map((step) => step.verb);
    for (const change of upcoming)
      for (const verb of Object.keys(change.stepDetails ?? {})) expect(verbs).toContain(verb);
  });

  test("the newest answer about installed skills wins", () => {
    const row = { command: "dota install", meaning: "new" };
    expect(
      latestSkillUpdates([
        { source: "a", skillUpdates: [] },
        { source: "b", skillUpdates: [row] },
        { source: "c" },
      ]),
    ).toEqual([row]);
  });

  test("no card takes the place of another", () => {
    const places = lifecycle.cards.map((card) => card.place);
    expect(new Set(places).size).toBe(places.length);
  });
});

describe("names the gem dropped", () => {
  test.each(["dota generate", "dota checkout", "--flow custom"])("%s is gone", (name) => {
    for (const { path, text } of sources) {
      const copy = path === "data/commands.ts" ? text.replace(breakingChanges, "") : text;
      expect(copy).not.toContain(name);
    }
  });
});
