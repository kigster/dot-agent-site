/** The command sequence for a profile's first machine. */
export const firstMachine = [
  "gem install dot-agent                 # Ruby 4.0 or newer",
  "",
  "dota generate my-agents               # create your profile and publish it as a private GitHub repository",
  "dota configure                        # choose what it installs, block by block",
  "dota install --dry-run                # see what it would install",
  "dota install                          # install it, then say yes to commit and push your profile",
] as const;

/** What `dota generate` needs before it can publish. */
export const firstMachineNote =
  "`dota generate` creates the GitHub repository through the [GitHub CLI](https://cli.github.com), so run `gh auth login` first. To publish somewhere else, give it the address of an empty repository instead of a name.";

/** Every machine after the first clones the same profile, by its git address. */
export const nextMachine = [
  "gem install dot-agent",
  "dota checkout git@github.com:you/my-agents   # clone your private profile",
  "dota install",
] as const;

/** Bringing skills and plugins up to date with their sources. */
export const keepCurrent = [
  "dota refresh     # pull every skill and plugin source again, update what dota installed",
] as const;

export const profileLocation = "~/.config/dot-agent/profile";

/** What a profile holds, from the README. */
export const profileLayout = [
  { path: "config/configuration.yml", meaning: "What `install` installs" },
  {
    path: "config/AGENTS.md",
    meaning: "Your own instructions, appended to the gem's generic ones",
  },
  { path: "context/", meaning: "Files every agent may read, installed at `~/.agents/context`" },
  { path: "src/skills, src/plugins", meaning: "Skills and plugins you write yourself" },
  { path: ".dot-agent.yml", meaning: "The marker that says the directory is a private profile" },
] as const;
