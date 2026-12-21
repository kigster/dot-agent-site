import type { Lifecycle } from "./lifecycle";

/**
 * Commands being built in the gem and not yet on its main branch. Nothing here
 * is rendered: tests fail when a page or the published data names one. When a
 * command merges, check its copy against the gem's README, move it into
 * `commands.ts` or `lifecycle.ts`, and delete it here.
 */
export const upcomingCommands = ["dota concept", "dota local", "dota hooks"] as const;

/** The lifecycle once every command above has merged. */
export const upcomingLifecycle: Lifecycle = {
  cards: [
    {
      place: "first",
      title: "Your first machine",
      tone: 1,
      steps: [
        {
          command: "dota local generate",
          effect: "Creates your profile and its private GitHub repository.",
        },
        { command: "dota configure", effect: "Asks what to install, block by block." },
        { command: "dota install", effect: "Sets up this machine." },
        { command: "dota hooks", effect: "Installs hooks into your agents." },
      ],
    },
    {
      place: "next",
      title: "Every other machine",
      tone: 2,
      steps: [
        { command: "dota local clone", effect: "Clones the profile you pushed." },
        { command: "dota install", effect: "Sets this machine up the same way." },
        { command: "dota hooks", effect: "Installs hooks into your agents." },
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
          command: "dota local commit",
          effect: "Commits the change, once the configuration is valid.",
        },
        { command: "dota local push", effect: "Pushes it to your private repository." },
        { command: "dota install", effect: "Applies it here." },
      ],
    },
    {
      place: "last",
      title: "You are leaving",
      tone: 4,
      // What `remove` deletes is undecided, so its effect stays unwritten.
      steps: [{ command: "dota local remove", effect: "" }],
    },
  ],
  routes: [
    { place: "first", direction: "toRepository", label: "push" },
    { place: "next", direction: "fromRepository", label: "clone" },
    { place: "configuration", direction: "toRepository", label: "push" },
  ],
};
