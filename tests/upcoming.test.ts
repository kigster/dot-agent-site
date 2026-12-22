import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { breakingChanges, commandGroups, shippedCommandGroups } from "../src/data/commands";
import { lifecycle, shippedCards } from "../src/data/lifecycle";
import { addCommands, merge, upcoming } from "../src/data/upcoming";

const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((path) => /\.(astro|ts)$/.test(path) && path !== "data/upcoming.ts")
  .map((path) => ({ path, text: readFileSync(`src/${path}`, "utf8") }));

const shippedCommands = shippedCommandGroups.flatMap((group) =>
  group.commands.map((row) => row.command),
);
const newCommands = upcoming
  .flatMap((change) => change.commands ?? [])
  .map((row) => row.command)
  .filter((command) => !shippedCommands.includes(command));

describe("what the gem has not merged", () => {
  test("lives in upcoming.ts and nowhere else", () => {
    for (const command of newCommands)
      expect(sources.filter(({ text }) => text.includes(command)).map(({ path }) => path)).toEqual(
        [],
      );
  });

  test("is shown before the command that removes everything", () => {
    const names = commandGroups
      .find((group) => group.title === "Your private profile")!
      .commands.map((row) => row.command);
    expect(names.slice(-newCommands.length - 1)).toEqual([...newCommands, "dota local remove"]);
  });

  test("leaves every page when upcoming is empty", () => {
    expect(addCommands(shippedCommandGroups, [])).toEqual(shippedCommandGroups);
    expect(merge(shippedCards, [], "place")).toEqual(shippedCards);
  });

  test("a changed command takes the place of the shipped one", () => {
    const row = { command: "dota refresh", meaning: "new" };
    const rows = addCommands(shippedCommandGroups, [{ source: "a", commands: [row] }]).flatMap(
      (group) => group.commands,
    );
    expect(rows.map(({ command }) => command)).toEqual(shippedCommands);
    expect(rows).toContainEqual(row);
  });

  test("merge replaces an item with the same key and appends the rest", () => {
    const base = [
      { name: "a", value: 1 },
      { name: "b", value: 1 },
    ];
    const added = [
      { name: "a", value: 2 },
      { name: "c", value: 2 },
    ];
    expect(merge(base, added, "name")).toEqual([added[0], base[1], added[1]]);
  });

  test("no card takes the place of another", () => {
    const places = lifecycle.cards.map((card) => card.place);
    expect(new Set(places).size).toBe(places.length);
  });
});

describe("what a destructive command says", () => {
  const purge = lifecycle.cards.find((card) => card.place === "purge");

  test.skipIf(!purge)("purge lists first, offers a backup, then warns that it deletes", () => {
    const [list, remove] = purge!.steps;
    expect(list.command).toEndWith(" -n");
    expect(remove.command).toContain("--backup");
    expect(purge!.warning).toContain("deletes them for good");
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
