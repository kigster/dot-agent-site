export interface CommandRow {
  command: string;
  meaning: string;
}

export interface CommandGroup {
  title: string;
  commands: readonly CommandRow[];
}

/** Every command `dota` has, grouped by the job it does. */
export const commandGroups: readonly CommandGroup[] = [
  {
    title: "See how it fits together",
    commands: [
      {
        command: "dota concept explain",
        meaning:
          "Explain in words what `dota` does, on the terminal. `--less` shows it in `less`; `--markdown` and `--pdf` open it in your default application",
      },
      {
        command: "dota concept show",
        meaning: "Draw how you use `dota`, from a new machine to leaving, as boxes and arrows",
      },
    ],
  },
  {
    title: "Create and share your profile",
    commands: [
      {
        command: "dota generate REPO [DIRECTORY]",
        meaning:
          "Create your private profile in `~/.config/dot-agent/profile` and publish it to REPO: a name for a new private GitHub repository, or the address of an empty one",
      },
      {
        command: "dota checkout REPO",
        meaning:
          "Clone your private profile repository into the profile directory. REPO is any address `git clone` accepts",
      },
    ],
  },
  {
    title: "Manage agentic environment",
    commands: [
      {
        command: "dota install",
        meaning:
          "Install the agents and executables, assemble skills and plugins, copy into `~/.agents`, link into `~/.claude`",
      },
      {
        command: "dota refresh",
        meaning:
          "Pull every source, update the skills and plugins in `~/.agents`, relink. Runs no installers",
      },
      {
        command: "dota list",
        meaning: "Show every source, how it is narrowed, and what it installed",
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
    ],
  },
  {
    title: "Configuration",
    commands: [
      {
        command: "dota configure",
        meaning:
          "Write the configuration from the shipped one, block by block. `--edit` opens the one you have in your editor and validates it",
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

export const commandFootnote =
  "Every command that writes takes `-n` / `--dry-run`. Every command takes `--help`, and every command but `completion` takes `--profile DIR` and `-v`.";
