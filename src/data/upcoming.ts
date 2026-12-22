import type { CommandGroup, CommandRow } from "./commands";
import type { Walkthrough } from "./gettingStarted";
import type { LifecycleCard } from "./lifecycle";
import type { StartingConfiguration } from "./startingConfigurations";
import type { InstructionFile } from "./symlinks";

/**
 * What dota 1.1.0 adds that is not on the gem's main branch yet, one constant
 * per pull request. The site shows all of it, taken from those branches. An
 * item with the name of one the site has already takes its place.
 *
 * - A pull request changed: edit its constant here.
 * - It will not make the release: take its constant out of `upcoming`. Its
 *   copy leaves every page, and what main does today shows again.
 * - It merged: check the copy against main's README, move it into the module
 *   it belongs to, and delete the constant.
 *
 * tests/upcoming.test.ts keeps these commands out of every other file.
 */
export interface UpcomingChange {
  /** Where the gem builds it. */
  source: string;
  /** New ones go into the "Your private profile" group, before `remove`. */
  commands?: readonly CommandRow[];
  cards?: readonly LifecycleCard[];
  walkthroughs?: readonly Walkthrough[];
  profileEntries?: readonly { path: string; meaning: string }[];
  /** What each command does to a skill that is already installed. */
  skillUpdates?: readonly CommandRow[];
  startingConfigurations?: readonly StartingConfiguration[];
  instructionFiles?: readonly InstructionFile[];
  /** Sentences for the warning beside the profile's contents. */
  warnings?: readonly string[];
}

const gather: UpcomingChange = {
  source: "kigster/dot-agent#53",
  commands: [
    {
      command: "dota local gather",
      meaning:
        "Copy the skills and plugins you had before `dota` into your profile, so `install` puts them on every machine. `--skills` and `--except` narrow it. It names what it leaves out",
    },
  ],
  cards: [
    {
      place: "gather",
      title: "You already have skills",
      tone: 4,
      steps: [
        {
          command: "dota local gather",
          kind: "dota",
          effect:
            "Copies them into your profile and your configuration. The originals stay. It names each file that looks like it holds a secret.",
        },
        {
          command: "dota local commit",
          kind: "git",
          effect:
            "Puts the copies into git. Take any secret out first: commit does not look for them.",
        },
        {
          command: "dota local push",
          kind: "git",
          effect: "Makes them available to your other machines.",
        },
        {
          command: "dota install",
          kind: "dota",
          effect: "Installs them. Elsewhere, run it after `dota local pull`.",
        },
      ],
    },
  ],
  profileEntries: [
    { path: "src/vendor/", meaning: "Skills and plugins `dota local gather` copied in" },
  ],
};

const purge: UpcomingChange = {
  source: "kigster/dot-agent#54",
  commands: [
    {
      command: "dota local purge",
      meaning:
        "Delete for good the skills and plugins `dota` did not install, in `~/.agents` and for every agent your configuration names. `-n` lists them and changes nothing. Deleting needs `--reset-my-environment` and a yes for each agent. With `--backup` it keeps a copy, but marketplace plugins are uninstalled and only the commands to install them again are kept",
    },
  ],
  cards: [
    {
      place: "purge",
      title: "You want to start clean",
      tone: 4,
      steps: [
        {
          command: "dota local purge -n",
          kind: "dota",
          effect:
            "Lists every skill and plugin dota did not install, for all the agents your configuration names. Changes nothing.",
        },
        {
          command: "dota local purge \\\n  --reset-my-environment \\\n  --backup",
          kind: "destructive",
          effect:
            "Asks for each agent, then moves them into a backup. Marketplace plugins are uninstalled; the backup keeps only the commands to install them again.",
        },
      ],
      warning:
        "Without `--backup` it deletes them for good. `dota local gather` does not save everything first. It leaves out marketplace plugins, plugins of Amp, opencode and Pi, skills that link outside themselves, and skills whose name your profile already has with other content.",
    },
  ],
  warnings: [
    "`dota local purge --reset-my-environment` is the exception: it deletes what `dota` did not install, for good unless you add `--backup`.",
  ],
};

const removeHooks: UpcomingChange = {
  source: "kigster/dot-agent#69",
  commands: [
    {
      command: "dota local remove",
      meaning:
        "List what `dota` installed on this machine, ask, then remove it, its links, its hooks and the local profile. Keeps every file you edited. Alias `r`",
    },
  ],
  cards: [
    {
      place: "leave",
      title: "You stop using dota",
      tone: 4,
      steps: [
        {
          command: "dota local remove",
          kind: "destructive",
          effect:
            "Lists what dota installed, asks, then removes it with its links, its hooks and the local profile. Keeps every file you edited, and your repository.",
        },
      ],
    },
  ],
};

const antigravityInstructions: UpcomingChange = {
  source: "kigster/dot-agent#70",
  instructionFiles: [{ path: "~/.gemini/AGENTS.md", reader: "Antigravity" }],
  startingConfigurations: [
    {
      term: "Gemini Neon",
      flow: "gemini-neon",
      meaning: "Google's Antigravity CLI (`agy`), and a skill for the Gemini API",
    },
  ],
};

const sourceCommits: UpcomingChange = {
  source: "kigster/dot-agent#71",
  commands: [
    {
      command: "dota refresh",
      meaning:
        "Move every source to its newest commit, update the skills and plugins in `~/.agents`, relink. Runs no installers",
    },
    {
      command: "dota list",
      meaning: "Show every source, its commit, how it is narrowed, and what it installed",
    },
  ],
  cards: [
    {
      place: "sources",
      title: "Sources change upstream",
      tone: 3,
      steps: [
        {
          command: "dota refresh",
          kind: "dota",
          effect:
            "Moves every source to its newest commit, records it, and updates your skills and plugins. Runs no installers.",
        },
        {
          command: "dota local commit",
          kind: "git",
          effect: "Commits the new record.",
        },
        {
          command: "dota local push",
          kind: "git",
          effect: "Tells your other machines about it.",
        },
      ],
    },
    {
      place: "pull",
      title: "Another machine needs that change",
      tone: 3,
      steps: [
        {
          command: "dota local pull",
          kind: "git",
          effect: "Brings the profile up to date.",
        },
        {
          command: "dota install",
          kind: "dota",
          effect:
            "Installs what you added and removes the skills and plugins you dropped. After a refresh, add `--overwrite` to update the skills that are there.",
        },
      ],
    },
  ],
  walkthroughs: [
    {
      title: "When a skill or plugin changes at its source",
      lines: [
        "dota refresh         # move every source to its newest commit and update what dota installed",
        "dota local commit    # the commits are recorded in your profile",
        "dota local push",
      ],
    },
    {
      title: "To bring those updates to another machine",
      lines: [
        "dota local pull",
        "dota install --overwrite    # the same commits; copies you edited are saved first",
      ],
    },
  ],
  profileEntries: [
    {
      path: "config/source-commits.csv",
      meaning: "The commit of each repository `install` uses; `refresh` moves them",
    },
  ],
  skillUpdates: [
    {
      command: "dota install",
      meaning:
        "Installs what is missing, at the commits your profile records, and leaves the skills that are there. It says how many are behind",
    },
    {
      command: "dota refresh",
      meaning:
        "Moves every source to its newest commit, records it in your profile, and updates each skill `dota` installed, unless you edited it",
    },
    {
      command: "dota install --overwrite",
      meaning:
        "Brings the skills that are there to the recorded commits. A copy you edited is saved under `~/.agents/.backups` first",
    },
  ],
};

export const upcoming: readonly UpcomingChange[] = [
  gather,
  purge,
  removeHooks,
  antigravityInstructions,
  sourceCommits,
];

/** `base` with each added item in the place of the one with the same `key`, or at the end. */
export function merge<Item>(
  base: readonly Item[],
  added: readonly Item[],
  key: keyof Item,
): readonly Item[] {
  return added.reduce<readonly Item[]>((items, item) => {
    const index = items.findIndex((candidate) => candidate[key] === item[key]);
    return index < 0 ? [...items, item] : items.with(index, item);
  }, base);
}

/** Rows the groups have are replaced; new ones go before the command that removes everything. */
export function addCommands(
  groups: readonly CommandGroup[],
  changes: readonly UpcomingChange[],
): readonly CommandGroup[] {
  const added = changes.flatMap((change) => change.commands ?? []);
  const known = new Set(groups.flatMap((group) => group.commands.map((row) => row.command)));
  const replacing = added.filter((row) => known.has(row.command));
  const fresh = added.filter((row) => !known.has(row.command));

  return groups.map((group) => {
    const commands = group.commands.map(
      (row) => replacing.find((other) => other.command === row.command) ?? row,
    );
    const last = commands.findIndex((row) => row.command === "dota local remove");
    return { ...group, commands: last < 0 ? commands : commands.toSpliced(last, 0, ...fresh) };
  });
}
