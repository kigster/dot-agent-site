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
      "A copy nobody edited is brought up to date. Anything you made or edited by hand is left alone and reported.",
  },
  {
    verb: "Links",
    summary:
      "every agent's instructions file to `~/.agents/AGENTS.md`, and `~/.agents` into `~/.claude`.",
    detail:
      "A real file where a link goes is moved aside first, as `<name>.backup.on.<YYYY-MM-DD>`.",
  },
] as const;
