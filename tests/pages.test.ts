import { existsSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { commandGroups, commandPages, slashCommands } from "../src/data/commands";
import { walkthroughs } from "../src/data/gettingStarted";
import { lifecycle, routesOf } from "../src/data/lifecycle";
import { neighbours, oldAnchors, pageAt, pageGroups, pages, trail } from "../src/data/pages";
import { breadcrumbs } from "../src/data/seo";
import { pageSources } from "../src/lib/lastModified";

const paths = pages.map(({ path }) => path);

describe("the list of pages", () => {
  test("has no address or heading twice", () => {
    expect(new Set(paths).size).toBe(paths.length);
    expect(new Set(pages.map(({ heading }) => heading)).size).toBe(pages.length);
  });

  test("counts the lines to copy on the installation page", () => {
    const lines = walkthroughs[0].lines.filter(Boolean);
    const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
    expect(pageAt("/install").description).toContain(`${words[lines.length]} lines to copy.`);
  });

  test("gives every menu more than one page", () => {
    for (const { id } of pageGroups)
      expect(pages.filter(({ group }) => group === id).length).toBeGreaterThan(1);
  });

  test("keeps the pages of a menu together in reading order", () => {
    const order = pages.map(({ group }) => group).filter((group, i, all) => group !== all[i - 1]);
    const menus = order.filter(Boolean);
    expect(menus).toEqual(pageGroups.map(({ id }) => id));
  });

  test("finds a page with or without a slash at the end, and no other", () => {
    expect(pageAt("/commands/")).toBe(pageAt("/commands"));
    expect(pageAt("/").path).toBe("/");
    expect(() => pageAt("/nowhere")).toThrow("/nowhere");
  });

  test("leads from the first page to the last and back", () => {
    expect(neighbours(pages[0]).previous).toBeUndefined();
    expect(neighbours(pages.at(-1)!).next).toBeUndefined();
    const walked = [pages[0]];
    for (let next = neighbours(pages[0]).next; next; next = neighbours(next).next) {
      expect(neighbours(next).previous).toBe(walked.at(-1));
      walked.push(next);
    }
    expect(walked).toEqual([...pages]);
  });
});

test("breadcrumbs follow the address", () => {
  expect(trail(pageAt("/commands/profile")).map(({ path }) => path)).toEqual([
    "/",
    "/commands",
    "/commands/profile",
  ]);
  expect(trail(pageAt("/commands")).map(({ path }) => path)).toEqual(["/", "/commands"]);
  expect(JSON.stringify(breadcrumbs(pageAt("/why")))).toContain(
    '"position":2,"name":"The problem"',
  );
});

test("every old section leads to a page", () => {
  for (const id of ["drift", "configuration", "install", "get-started", "lifecycle", "commands"])
    expect(oldAnchors).toHaveProperty(id);
  for (const path of Object.values(oldAnchors)) expect(paths).toContain(path);
});

test("the pages of commands hold every command once, in the order of dota --help, then the slash commands", () => {
  const shown = Object.values(commandPages).flatMap((groups) =>
    groups.flatMap(({ commands }) => commands),
  );
  expect(shown).toEqual([...commandGroups, slashCommands].flatMap(({ commands }) => [...commands]));
  for (const path of Object.keys(commandPages)) expect(paths).toContain(path);
});

test("a drawing of some cards has only their wires", () => {
  expect(routesOf(["first", "next"]).map(({ label }) => label)).toEqual(["push", "clone"]);
  expect(routesOf(lifecycle.cards.map(({ place }) => place))).toEqual([...lifecycle.routes]);
});

describe("what dates a page", () => {
  test("is its own file and what it imports, not the frame around it", () => {
    const sources = pageSources("/machines");
    expect(sources).toContain("src/pages/machines.astro");
    expect(sources).toContain("src/components/MachinesDiagram.astro");
    expect(sources).toContain("src/data/machines.ts");
    expect(sources.join()).not.toContain("layouts");
    expect(sources.join()).not.toContain("SiteHeader");
  });

  test("is known for every page", () => {
    for (const path of paths) expect(existsSync(pageSources(path)[0])).toBeTrue();
    expect(pageSources("/nowhere")).toEqual([]);
  });
});
