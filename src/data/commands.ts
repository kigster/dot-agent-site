/** The commands, in the order a person meets them. */
export const commands = [
  {
    command: "dota generate NAME [REMOTE]",
    meaning:
      "Create your private profile in `~/.config/dot-agent/profile` as a git repository and push it to your GitHub account, or to REMOTE",
  },
  {
    command: "dota checkout NAME",
    meaning:
      "Pull your private profile repository into `~/.config/dot-agent/profile` on another machine",
  },
  {
    command: "dota configure --with EDITOR",
    meaning: "Open the configuration in `vscode`, `cursor`, `vim`, `emacs` or `jetbrains`",
  },
  {
    command: "dota install",
    meaning:
      "Install the agents and executables, assemble skills and plugins, copy into `~/.agents`, link into `~/.claude`",
  },
  {
    command: "dota refresh",
    meaning:
      "Pull every skill and plugin source again and update what dota installed. Runs no installers",
  },
  { command: "dota list", meaning: "Show every source, how it is narrowed, and what it installed" },
  {
    command: "dota agents [VERB] [NAME…]",
    meaning:
      "`list` what is here, `install` what is missing, or `update` each with its `update:` line",
  },
  { command: "dota executables [VERB] […]", meaning: "The same, for the `executables:` block" },
  {
    command: "dota config validate [FILE]",
    meaning: "Check the configuration against the JSON schema and the installer's own checks",
  },
  { command: "dota completion bash|zsh", meaning: "Print a shell completion script" },
] as const;

export const commandFootnote =
  "Every command that writes takes `-n` / `--dry-run`, and every command takes `--profile DIR`, `-v` and `--help`.";
