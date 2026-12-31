export interface CommandRow {
  command: string;
  meaning: string;
}

export interface CommandGroup {
  title: string;
  commands: readonly CommandRow[];
}

/** Every command `dota` has, under the headings of `dota --help`. */
export const commandGroups: readonly CommandGroup[] = [
  {
    title: "See how it fits together",
    commands: [
      {
        command: "dota concept explain",
        meaning:
          "Explain in words what `dota` does, on the terminal. `--less` pages it, `--markdown` and `--pdf` open it in your default application, and `-o FILE` saves it instead",
      },
      {
        command: "dota concept show",
        meaning:
          "Draw how you use `dota`, from a new machine to leaving, as boxes and arrows coloured by what each command does",
      },
      {
        command: "dota concept mermaid",
        meaning: "Open the same flowcharts in your browser, drawn by Mermaid",
      },
      {
        command: "dota concept sdlc",
        meaning:
          "Open the review cycle in your browser, from an issue to the merge, with every label of `pr-review-labels`. Alias `lifecycle`",
      },
    ],
  },
  {
    title: "Your private profile",
    commands: [
      {
        command: "dota local generate [REPO]",
        meaning:
          "Create your profile and publish it to a private repository, `dot-agent-$USER` unless REPO gives a name or an address. A missing GitHub one is created; before using or overwriting one that exists, `dota` asks. Alias `g`",
      },
      {
        command: "dota local commit",
        meaning:
          "Check the configuration, name what looks like a secret, then commit every change in the profile. `-m` sets the message. Alias `c`",
      },
      {
        command: "dota local push",
        meaning:
          "Name what looks like a secret in the profile's commits, then push them to `origin`. Alias `p`",
      },
      {
        command: "dota local pull",
        meaning:
          "Bring the profile up to date with `origin`. Stops for changes of yours, but not for the files `dota` writes itself, `config/file-manifest.csv` and `config/source-commits.csv`",
      },
      {
        command: "dota local clone REPO",
        meaning:
          "Clone your profile into the profile directory. REPO is any address `git clone` accepts. Alias `l`",
      },
      {
        command: "dota local gather",
        meaning:
          "Copy the skills and plugins you had before `dota` into your profile, so `install` puts them on every machine. `--skills` and `--except` narrow it. It names what it leaves out. The originals stay. `dota install`, `dota refresh` and `dota local remove` save one in `~/.agents` under `~/.agents/.backups` before they replace or remove it; `dota local purge` keeps one only with `--backup`",
      },
      {
        command: "dota local purge",
        meaning:
          "Delete for good the skills and plugins `dota` did not install, in `~/.agents` and for every agent your configuration names. `-n` lists them and changes nothing. Deleting needs `--reset-my-environment` and a yes for each agent. Only `--backup` keeps a copy, and of a marketplace plugin it keeps just the command to install it again",
      },
      {
        command: "dota local remove",
        meaning:
          "List what `dota` installed on this machine, ask, then remove it, its links, its hooks and the local profile. Keeps every file you edited, and refuses while the profile holds anything your repository does not. Alias `r`",
      },
    ],
  },
  {
    title: "Manage agentic environment",
    commands: [
      {
        command: "dota install",
        meaning:
          "Install the agents and executables, assemble skills and plugins, copy into `~/.agents`, link into `~/.claude`. Always adds the skills that teach your agents `dota`",
      },
      {
        command: "dota refresh",
        meaning:
          "Move every source to its newest commit, update the skills and plugins in `~/.agents`, relink. Runs no installers",
      },
      {
        command: "dota list",
        meaning: "Show every source, its commit, how it is narrowed, and what it installed",
      },
      {
        command: "dota agents [VERB] [NAME…]",
        meaning:
          "`list` what is here, `install` what is missing, or `update` each with its `update:` line",
      },
      {
        command: "dota executables [VERB] […]",
        meaning: "The same, for the `executables:` block",
      },
      {
        command: "dota hooks [AGENT…]",
        meaning:
          "Install the hooks the configuration declares into each coding agent, or only the ones you name",
      },
    ],
  },
  {
    title: "Configuration",
    commands: [
      {
        command: "dota configure",
        meaning:
          "Write the configuration from one or more that the gem ships, merged. `--flow ruby,python` picks them without asking; `--edit` opens yours in your editor, then validates it",
      },
      {
        command: "dota config validate [FILE]",
        meaning: "Check the configuration against the JSON schema and the installer's own checks",
      },
      { command: "dota examples", meaning: "Print the example configuration" },
    ],
  },
  {
    title: "Other",
    commands: [
      { command: "dota version", meaning: "Print the version" },
      { command: "dota completion bash|zsh", meaning: "Print a shell completion script" },
    ],
  },
];

/** The skills every `dota install` gives the agents, which Claude Code runs as slash commands. */
export const slashCommands: CommandGroup = {
  title: "In your agent",
  commands: [
    {
      command: "/dota-generate [REPO]",
      meaning: "Create your private profile, then its configuration",
    },
    {
      command: "/dota-install [PART…]",
      meaning:
        "Install everything your profile lists except hooks, or only the parts you name: `agents`, `skills`, `executables`, `hooks`",
    },
    { command: "/dota-refresh", meaning: "Move every source to its newest commit" },
    { command: "/dota-list", meaning: "Show every source and what it installed" },
    {
      command: "/dota-concept",
      meaning: "Open the diagrams of how `dota` works in your browser",
    },
    { command: "/dota-sdlc", meaning: "Open the diagram of the review cycle and its labels" },
    {
      command: "/github-complete PR",
      meaning:
        "Work out what a pull request or an issue needs next, and do that one step: build, review, fix or merge. Takes its number or URL",
    },
  ],
};

export const commandFootnote =
  "Every command that changes your profile, your configuration or what is installed takes `-n` / `--dry-run`. Every command takes `--help`, and every command but `completion` takes `--profile DIR` and `-v`.";

export const breakingChanges =
  "Coming from 1.0.1? `dota generate` is now `dota local generate`, `dota checkout` is now `dota local clone`, `dota install` no longer updates the skills that are there, which `dota refresh` does, and a failed install exits 1. The README lists [every breaking change](https://github.com/kigster/dot-agent#latest-release-backwards-compatibility), and the [CHANGELOG](https://github.com/kigster/dot-agent/blob/main/CHANGELOG.md) every release.";

/** Each page of commands: whole groups, or part of one that is too long for a screen. */
export const commandPages: Readonly<Record<string, readonly CommandGroup[]>> = (() => {
  const [concept, profile, environment, configuration, other] = commandGroups;
  const part = (from: number, to?: number): CommandGroup => ({
    title: profile.title,
    commands: profile.commands.slice(from, to),
  });
  return {
    "/commands": [concept],
    "/commands/profile": [part(0, 5)],
    "/commands/skills-on-disk": [part(5)],
    "/commands/environment": [environment],
    "/commands/configuration": [configuration, other],
    "/commands/in-your-agent": [slashCommands],
  };
})();
