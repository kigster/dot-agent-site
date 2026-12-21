import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { commandGroups } from "../src/data/commands";
import { lifecycle } from "../src/data/lifecycle";
import { upcomingCommands, upcomingLifecycle } from "../src/data/upcoming";

const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).filter(
  (path) => /\.(astro|ts)$/.test(path) && path !== "data/upcoming.ts",
);

describe("commands the gem has not merged", () => {
  test.each([...upcomingCommands])("%s appears nowhere but in upcoming.ts", (command) => {
    for (const path of sources) expect(readFileSync(`src/${path}`, "utf8")).not.toContain(command);
  });

  test("no component or page imports them", () => {
    for (const path of sources)
      expect(readFileSync(`src/${path}`, "utf8")).not.toMatch(/["'][^"']*\/upcoming["']/);
  });

  test("the upcoming lifecycle names only commands that exist or are upcoming", () => {
    const known = [
      ...commandGroups.flatMap((group) => group.commands.map((row) => row.command)),
      ...lifecycle.cards.flatMap((card) => card.steps.map((step) => step.command)),
      ...upcomingCommands,
    ].map((command) => command.split(" ").slice(0, 2).join(" "));
    for (const card of upcomingLifecycle.cards)
      for (const step of card.steps)
        expect(known).toContain(step.command.split(" ").slice(0, 2).join(" "));
  });
});
