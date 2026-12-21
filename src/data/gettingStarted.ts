/** The command sequence for a profile's first machine. */
export const firstMachine = [
  "gem install dot-agent                 # Ruby 4.0 or newer",
  "",
  "dota generate my-agents               # create your private profile repository and push it to GitHub",
  "dota configure --with vscode          # or cursor, vim, emacs, jetbrains",
  "dota install --dry-run                # see what it would install",
  "dota install                          # install it",
] as const;

/** Every machine after the first checks the same profile out. */
export const nextMachine = [
  "gem install dot-agent",
  "dota checkout my-agents               # pull your private profile into ~/.config/dot-agent/profile",
  "dota install",
] as const;

/** Keeping every machine current. */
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
