import { describe, expect, test } from "bun:test";
import { relativeSymlinkTarget } from "../src/lib/symlinks";
import {
  instructionLinks,
  instructionsTarget,
  shippedInstructionFiles,
} from "../src/data/symlinks";

describe("relativeSymlinkTarget", () => {
  test("a file in home links down into ~/.agents", () => {
    expect(relativeSymlinkTarget("~/AGENTS.md", instructionsTarget)).toBe(".agents/AGENTS.md");
  });

  test("one directory deep climbs once", () => {
    expect(relativeSymlinkTarget("~/.claude/CLAUDE.md", instructionsTarget)).toBe(
      "../.agents/AGENTS.md",
    );
  });

  test("two directories deep climbs twice", () => {
    expect(relativeSymlinkTarget("~/.config/opencode/AGENTS.md", instructionsTarget)).toBe(
      "../../.agents/AGENTS.md",
    );
  });

  test("rejects a path outside home", () => {
    expect(() => relativeSymlinkTarget("/etc/AGENTS.md", instructionsTarget)).toThrow(/under ~\//);
  });
});

describe("instructionLinks", () => {
  test("lists the instruction files the README names, each with a target", () => {
    expect(instructionLinks.length).toBeGreaterThanOrEqual(shippedInstructionFiles.length);
    for (const link of instructionLinks) expect(link.target).toEndWith(".agents/AGENTS.md");
  });
});
