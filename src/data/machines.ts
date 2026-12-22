/** The "every machine" diagram: one profile, checked out and installed on each machine. */
export const profileRepository = {
  url: "github.com/you/my-agents",
  visibility: "private",
  files: ["config/configuration.yml", "config/AGENTS.md", "context/", "src/skills/"],
};

export const machines = [
  { name: "laptop", system: "macOS" },
  { name: "desktop", system: "Linux" },
  { name: "build box", system: "Linux" },
] as const;

/**
 * The commands each machine runs, typed out in turn by the animation. A line
 * ending in a backslash continues on the next, so each fits its card.
 */
export const machineCommands = [
  "dota local clone \\\n  git@github.com:you/my-agents",
  "dota install",
] as const;

/** What each machine has once `dota install` finishes. */
export const machineResults = [
  "agents and executables installed",
  "skills and plugins in ~/.agents",
  "instructions linked for every agent",
] as const;
