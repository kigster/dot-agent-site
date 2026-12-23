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
      "Each repository is taken at the commit your profile records. A fetch replaces the previous checkout only once it succeeds.",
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
      "A real instructions file is moved aside first, as `<name>.backup.on.<YYYY-MM-DD>`. Anything of yours in `~/.claude` stays and is reported.",
  },
] as const;

/** What each command does to a skill that is already installed. */
export const skillUpdates = [
  {
    term: "dota install",
    meaning:
      "Installs what is missing, at the commits your profile records, and leaves the skills that are there. It names those not at the recorded commits",
  },
  {
    term: "dota refresh",
    meaning:
      "Moves every source to its newest commit, records it in your profile, and updates each skill `dota` installed, unless you edited it",
  },
  {
    term: "dota install --overwrite",
    meaning:
      "Brings the skills that are there to the recorded commits. One you edited or made yourself is saved under `~/.agents/.backups` first",
  },
] as const;

export const installFailure =
  "When an installer or a source fails, `install` carries on with the rest, then names what failed and exits 1. `refresh` does the same for its sources.";
