import type { CommandRow } from "./commands";
import { merge, upcoming } from "./upcoming";

/** What `dota install` does, in the order it does it. */
export const installSteps = [
  {
    verb: "Installs",
    summary: "every missing entry under `agents:` and `executables:`.",
    detail:
      "The installers come from your configuration, often `curl … | sh`. `--no-executables` skips them.",
  },
  {
    verb: "Assembles",
    summary: "every source into `~/.local/share/dot-agent`, applying each source's filters.",
    detail:
      "A fetch runs in a scratch directory and replaces the previous checkout only once it succeeds.",
  },
  {
    verb: "Copies",
    summary: "the result into `~/.agents` as real files, with a record of where each came from.",
    detail:
      "An installed skill stays as it is until `dota refresh` updates it. What your profile holds itself follows the profile. `--overwrite` replaces the rest, and saves a copy you edited first.",
  },
  {
    verb: "Links",
    summary:
      "every agent's instructions file to `~/.agents/AGENTS.md`, and `~/.agents` into `~/.claude`.",
    detail:
      "A real file where a link goes is moved aside first, as `<name>.backup.on.<YYYY-MM-DD>`.",
  },
] as const;

/** What each command does to a skill that is already installed. */
export const shippedSkillUpdates: readonly CommandRow[] = [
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
];

export const skillUpdates = merge(
  shippedSkillUpdates,
  upcoming.flatMap((change) => change.skillUpdates ?? []),
  "command",
).map(({ command, meaning }) => ({ term: command, meaning }));

export const installFailure =
  "When an installer or a source fails, `install` carries on with the rest, then names what failed and exits 1. `refresh` does the same for its sources.";
