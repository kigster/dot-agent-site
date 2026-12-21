import { profileRepository } from "./machines";

/** One step in a card: a command, or a few lines run together, and what it does. */
export interface LifecycleStep {
  /** A line ending in a backslash continues on the next, so each fits its card. */
  command: string;
  effect: string;
}

/** Where a card sits around the repository. The names are grid areas. */
export type LifecyclePlace = "first" | "next" | "sources" | "configuration" | "last";

/** A situation a person is in, and the commands for it, in order. */
export interface LifecycleCard {
  place: LifecyclePlace;
  title: string;
  /** Setting a machine up is 1 or 2; what happens later is 3 or 4. */
  tone: 1 | 2 | 3 | 4;
  steps: readonly LifecycleStep[];
}

/** A wire between a card and the repository, labelled with what crosses it. */
export type LifecycleRoute = { label: string } & (
  | { place: "first" | "configuration"; direction: "toRepository" }
  | { place: "next" | "last"; direction: "fromRepository" }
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

/** The flow with the commands the gem has today. */
export const lifecycle: Lifecycle = {
  cards: [
    {
      place: "first",
      title: "Your first machine",
      tone: 1,
      steps: [
        {
          command: "dota generate my-agents",
          effect: "Creates your profile and its private GitHub repository.",
        },
        {
          command: "dota configure",
          effect: "Asks what to install, block by block.",
        },
        {
          command: "dota install",
          effect: "Sets up this machine, then offers to commit and push your profile.",
        },
      ],
    },
    {
      place: "next",
      title: "Every other machine",
      tone: 2,
      steps: [
        {
          command: "dota checkout \\\n  git@github.com:you/my-agents",
          effect: "Clones the profile you pushed.",
        },
        {
          command: "dota install",
          effect: "Sets this machine up the same way.",
        },
      ],
    },
    {
      place: "sources",
      title: "A skill changed at its source",
      tone: 3,
      steps: [
        {
          command: "dota refresh",
          effect: "Pulls every source and updates your skills and plugins. Runs no installers.",
        },
      ],
    },
    {
      place: "configuration",
      title: "You want a different setup",
      tone: 3,
      steps: [
        {
          command: "dota configure --edit",
          effect: "Opens your configuration in your editor, then validates it.",
        },
        {
          command: "dota install",
          effect: "Applies it here, then offers to commit and push it.",
        },
      ],
    },
    {
      place: "last",
      title: "Another machine needs that change",
      tone: 3,
      steps: [
        {
          command: "cd ~/.config/dot-agent/profile\ngit pull",
          effect: "Brings the new configuration over.",
        },
        {
          command: "dota install",
          effect: "Installs what you added and removes the skills and plugins you dropped.",
        },
      ],
    },
  ],
  routes: [
    { place: "first", direction: "toRepository", label: "push" },
    { place: "next", direction: "fromRepository", label: "clone" },
    { place: "configuration", direction: "toRepository", label: "push" },
    { place: "last", direction: "fromRepository", label: "pull" },
  ],
};
