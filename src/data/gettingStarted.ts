import { merge, upcoming } from "./upcoming";

export interface Walkthrough {
  title: string;
  /** Shell lines; the copy button drops the comments. */
  lines: readonly string[];
  note?: string;
}

/** What to type in each situation, in the order a person meets them. */
export const shippedWalkthroughs: readonly Walkthrough[] = [
  {
    title: "On your first machine",
    lines: [
      "gem install dot-agent            # Ruby 4.0 or newer",
      "",
      "dota local generate my-agents    # create your profile and publish it as a private repository",
      "dota configure                   # choose what it installs",
      "dota install --dry-run           # see what it would install",
      "dota install                     # install it, then say yes to commit and push your profile",
    ],
    note: "`dota local generate` creates the GitHub repository through the [GitHub CLI](https://cli.github.com), so run `gh auth login` first. Without a name it is `dot-agent-$USER`. To publish somewhere else, give it the address of an empty repository.",
  },
  {
    title: "On every machine after that",
    lines: [
      "gem install dot-agent",
      "dota local clone git@github.com:you/my-agents   # clone your private profile",
      "dota install",
    ],
  },
  {
    title: "When you change your configuration",
    lines: [
      "dota configure --edit    # open it in your editor, then validate it",
      "dota local commit        # refuses while the configuration is invalid",
      "dota local push",
      "dota install",
    ],
  },
  {
    title: "To bring that change to another machine",
    lines: ["dota local pull", "dota install"],
  },
  {
    title: "When a skill or plugin changes at its source",
    lines: ["dota refresh    # pull every source and update what dota installed"],
  },
];

export const walkthroughs = merge(
  shippedWalkthroughs,
  upcoming.flatMap((change) => change.walkthroughs ?? []),
  "title",
);

export const warnings = [
  "`dota install` runs the installers your configuration lists, often `curl … | sh`. `dota install --dry-run` shows every step without taking it.",
  "`dota install` never deletes anything it did not copy without saving it first, but the installers may.",
  ...upcoming.flatMap((change) => change.warnings ?? []),
];

export const profileLocation = "~/.config/dot-agent/profile";

/** What a profile holds, from the README. */
export const profileLayout: readonly { path: string; meaning: string }[] = [
  { path: "config/configuration.yml", meaning: "What `install` installs" },
  {
    path: "config/AGENTS.md",
    meaning: "Your own instructions, appended to the gem's generic ones",
  },
  { path: "context/", meaning: "Files every agent may read, installed at `~/.agents/context`" },
  { path: "src/skills, src/plugins", meaning: "Skills and plugins you write yourself" },
  { path: "src/hooks", meaning: "The scripts your hooks run" },
  { path: "src/vendor/", meaning: "Skills and plugins `dota local gather` copied in" },
  {
    path: "config/file-manifest.csv",
    meaning: "Every file `install` installed, with its SHA-256 and source; written by `dota`",
  },
  ...upcoming.flatMap((change) => change.profileEntries ?? []),
  { path: ".dot-agent.yml", meaning: "The marker that says the directory is a private profile" },
];
