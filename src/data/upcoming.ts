import type { CommandGroup, CommandRow } from "./commands";
import type { LifecycleCard } from "./lifecycle";

/**
 * What dota 1.1.0 adds that is not on the gem's main branch yet, one constant
 * per pull request. The site shows all of it, taken from those branches.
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
  /** Rows for the "Your private profile" group, placed before `remove`. */
  commands?: readonly CommandRow[];
  cards?: readonly LifecycleCard[];
  profileEntries?: readonly { path: string; meaning: string }[];
  /** Replaces the detail of an install step, by its verb. */
  stepDetails?: Readonly<Record<string, string>>;
  /** What each command does to a skill that is already installed. */
  skillUpdates?: readonly CommandRow[];
}

const gather: UpcomingChange = {
  source: "kigster/dot-agent#53",
  commands: [
    {
      command: "dota local gather",
      meaning:
        "Copy the skills and plugins you had before `dota` into your profile, so `install` puts them on every machine. `--skills` and `--except` narrow it",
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
          effect: "Copies them into your profile. The originals stay.",
        },
        {
          command: "dota local commit",
          kind: "git",
          effect: "Commits the copies.",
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
        "Remove the skills and plugins `dota` did not install, asking for each agent. It needs `--reset-my-environment`; `--backup` moves them aside instead",
    },
  ],
  cards: [
    {
      place: "purge",
      title: "You want to start clean",
      tone: 4,
      steps: [
        {
          command: "dota local purge \\\n  --reset-my-environment",
          kind: "destructive",
          effect:
            "Removes the skills and plugins dota did not install, after asking for each agent. Gather the ones you want first.",
        },
      ],
    },
  ],
};

const fileManifest: UpcomingChange = {
  source: "kigster/dot-agent#52",
  profileEntries: [
    {
      path: "config/file-manifest.csv",
      meaning: "Every file `install` installed, with its SHA-256 and source; written by `dota`",
    },
  ],
  stepDetails: {
    Copies:
      "An installed skill stays as it is until `dota refresh` updates it. What your profile holds itself follows the profile. `--overwrite` replaces the rest, and saves a copy you edited first.",
  },
  skillUpdates: [
    {
      command: "dota install",
      meaning:
        "Installs what is missing and leaves the skills that are there. It says how many updates wait for `dota refresh`",
    },
    {
      command: "dota refresh",
      meaning: "Pulls every source and updates each skill `dota` installed, unless you edited it",
    },
    {
      command: "dota install --overwrite",
      meaning:
        "Replaces every skill that differs from its source. A copy you edited is saved under `~/.agents/.backups` first",
    },
  ],
};

/** Shows its table in place of the file manifest's, whose rows it extends. */
const sourceCommits: UpcomingChange = {
  source: "kigster/dot-agent#6",
  skillUpdates: [
    {
      command: "dota install",
      meaning:
        "Installs what is missing and leaves the skills that are there. It says when they are behind the commits your profile records",
    },
    {
      command: "dota refresh",
      meaning:
        "Pulls every source, updates each skill `dota` installed unless you edited it, and records the new commits in your profile",
    },
    {
      command: "dota install --overwrite",
      meaning:
        "Brings this machine to the recorded commits. A copy you edited is saved under `~/.agents/.backups` first",
    },
  ],
};

export const upcoming: readonly UpcomingChange[] = [gather, purge, fileManifest, sourceCommits];

/** `groups` with the upcoming commands before the one that removes everything. */
export function addCommands(
  groups: readonly CommandGroup[],
  changes: readonly UpcomingChange[],
): readonly CommandGroup[] {
  const added = changes.flatMap((change) => change.commands ?? []);
  return groups.map((group) => {
    const last = group.commands.findIndex((row) => row.command === "dota local remove");
    if (last < 0) return group;
    return { ...group, commands: group.commands.toSpliced(last, 0, ...added) };
  });
}

export function addCards(
  cards: readonly LifecycleCard[],
  changes: readonly UpcomingChange[],
): readonly LifecycleCard[] {
  return [...cards, ...changes.flatMap((change) => change.cards ?? [])];
}

export function replaceDetails<Step extends { verb: string; detail: string }>(
  steps: readonly Step[],
  changes: readonly UpcomingChange[],
): readonly Step[] {
  return steps.map((step) => ({
    ...step,
    detail: changes.reduce(
      (detail, change) => change.stepDetails?.[step.verb] ?? detail,
      step.detail,
    ),
  }));
}

/** The newest answer to "what happens to an installed skill", or nothing. */
export function latestSkillUpdates(changes: readonly UpcomingChange[]): readonly CommandRow[] {
  return changes.findLast((change) => change.skillUpdates)?.skillUpdates ?? [];
}
