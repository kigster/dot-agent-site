import { profileRepository } from "./machines";

/** What a command does to the machine, as `dota concept show` colours it. */
export const stepKinds = {
  dota: "dota command",
  git: "dota command that runs git",
  destructive: "destructive command",
} as const;

/** One step in a card: a command, and what it does. */
export interface LifecycleStep {
  /** A line ending in a backslash continues on the next, so each fits its card. */
  command: string;
  kind: keyof typeof stepKinds;
  effect: string;
  /** Run in place of the step before it, so it is copied by itself. */
  instead?: true;
}

/** Where a card sits around the repository. The names are grid areas. */
export type LifecyclePlace =
  "first" | "next" | "sources" | "configuration" | "pull" | "leave" | "gather" | "purge";

/** A situation a person is in, and the commands for it, in order. */
export interface LifecycleCard {
  place: LifecyclePlace;
  title: string;
  /** 1 and 2 set a machine up, 3 is everyday use, 4 is leaving and what is optional. */
  tone: 1 | 2 | 3 | 4;
  steps: readonly LifecycleStep[];
  /** What a person must know before running them, and what that covers. */
  warning?: { text: string; items: readonly string[] };
}

/** A wire between a card and the repository, labelled with what crosses it. */
export type LifecycleRoute = { label: string } & (
  | { place: "first" | "configuration"; direction: "toRepository" }
  | { place: "next" | "pull"; direction: "fromRepository" }
);

export interface Lifecycle {
  cards: readonly LifecycleCard[];
  routes: readonly LifecycleRoute[];
}

/** The private repository in the middle, which the wires lead to and from. */
export const lifecycleRepository = {
  title: "Your private repository",
  url: profileRepository.url,
  files: profileRepository.files,
};

/** The flow `dota concept show` draws. */
const cards: readonly LifecycleCard[] = [
  {
    place: "first",
    title: "Your first machine",
    tone: 1,
    steps: [
      {
        command: "dota local generate my-agents",
        kind: "git",
        effect: "Creates your profile and its private GitHub repository.",
      },
      {
        command: "dota configure",
        kind: "dota",
        effect: "Writes your configuration from one dota ships.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Sets up this machine, then offers to commit and push your profile.",
      },
      {
        command: "dota hooks",
        kind: "dota",
        effect: "Adds the hooks you declared to each agent.",
      },
    ],
  },
  {
    place: "next",
    title: "Every other machine",
    tone: 2,
    steps: [
      {
        command: "dota local clone \\\n  git@github.com:you/my-agents",
        kind: "git",
        effect:
          "Clones the profile you pushed. Run `gem install dot-agent` first, with Ruby 4.0 or newer.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Sets this machine up the same way.",
      },
      {
        command: "dota hooks",
        kind: "dota",
        effect: "Adds the same hooks to each agent.",
      },
    ],
  },
  {
    place: "sources",
    title: "Sources change upstream",
    tone: 3,
    steps: [
      {
        command: "dota refresh",
        kind: "dota",
        effect:
          "Moves every source to its newest commit, records it, and updates your skills and plugins. Runs no installers.",
      },
      {
        command: "dota local commit",
        kind: "git",
        effect: "Commits the new record.",
      },
      {
        command: "dota local push",
        kind: "git",
        effect: "Shares it with your other machines.",
      },
    ],
  },
  {
    place: "configuration",
    title: "Your configuration changes",
    tone: 3,
    steps: [
      {
        command: "dota configure --edit",
        kind: "dota",
        effect: "Opens it in your editor, then validates it.",
      },
      {
        command: "dota local commit",
        kind: "git",
        effect: "Commits it. Refuses while it is invalid.",
      },
      {
        command: "dota local push",
        kind: "git",
        effect: "Updates your private repository.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Applies it to this machine.",
      },
    ],
  },
  {
    place: "pull",
    title: "Another machine needs that change",
    tone: 3,
    steps: [
      {
        command: "dota local pull",
        kind: "git",
        effect: "Brings the profile up to date.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Installs what you added and removes the skills and plugins you dropped.",
      },
      {
        command: "dota install --overwrite",
        kind: "dota",
        instead: true,
        effect:
          "Instead, after a `dota refresh` elsewhere, to get the same versions. Copies you edited are saved first.",
      },
    ],
  },
  {
    place: "leave",
    title: "You stop using dota",
    tone: 4,
    steps: [
      {
        command: "dota local remove",
        kind: "destructive",
        effect:
          "Lists what dota installed, asks, then removes it with its links, its hooks and the local profile. Keeps every file you edited, and your repository.",
      },
    ],
  },
  {
    place: "gather",
    title: "You already have skills",
    tone: 4,
    steps: [
      {
        command: "dota local gather",
        kind: "dota",
        effect:
          "Copies them into your profile and your configuration. The originals stay. It names each file that looks like it holds a secret.",
      },
      {
        command: "dota local commit",
        kind: "git",
        effect:
          "Puts the copies into git. It names what looks like a secret but commits it anyway, and can miss one, so look through them first.",
      },
      {
        command: "dota local push",
        kind: "git",
        effect: "Makes them available to your other machines.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Installs them. Elsewhere, run it after `dota local pull`.",
      },
    ],
  },
  {
    place: "purge",
    title: "You want to start clean",
    tone: 4,
    steps: [
      {
        command: "dota local purge -n",
        kind: "dota",
        effect:
          "Lists every skill and plugin dota did not install, for all the agents your configuration names. Changes nothing.",
      },
      {
        command: "dota local purge \\\n  --reset-my-environment \\\n  --backup",
        kind: "destructive",
        effect:
          "Asks for each agent, then moves them into a backup. Of a marketplace plugin the backup keeps only the command to install it again, so what you changed inside it is lost.",
      },
      {
        command: "dota install",
        kind: "dota",
        effect: "Installs what your configuration lists.",
      },
    ],
    warning: {
      text: "Without `--backup` it deletes them for good. After `dota local gather`, files your profile's `.gitignore` covers stay on this machine only, and you still lose:",
      items: [
        "marketplace plugins, and plugins for Amp, opencode or Pi alone",
        "the older of two versions, and the skill you did not choose",
        "a skill that differs from one of that name in your profile",
        "a skill with a link that leads out of it",
        "the git history of a skill",
      ],
    },
  },
];

export const lifecycle: Lifecycle = {
  cards,
  routes: [
    { place: "first", direction: "toRepository", label: "push" },
    { place: "next", direction: "fromRepository", label: "clone" },
    { place: "configuration", direction: "toRepository", label: "push" },
    { place: "pull", direction: "fromRepository", label: "pull" },
  ],
};

export const cardAt = (place: LifecyclePlace): LifecycleCard =>
  lifecycle.cards.find((card) => card.place === place)!;

/** The wires of a drawing that shows only some of the cards. */
export const routesOf = (places: readonly LifecyclePlace[]): LifecycleRoute[] =>
  lifecycle.routes.filter((route) => places.includes(route.place));
