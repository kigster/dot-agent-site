import { site } from "./site";

/** The three gems that work together. */
export const family = [
  {
    name: "dot-agent",
    role: "Installs and syncs the agents, skills and plugins on each machine.",
    siteUrl: site.url,
    repositoryUrl: "https://github.com/kigster/dot-agent",
    current: true,
  },
  {
    name: "openlanes",
    role: "Drives a team of specialist agents over a project's `.plans/` folder, from spec to reviewed pull request. It never merges.",
    siteUrl: "https://openlanes.ai",
    repositoryUrl: "https://github.com/kigster/openlanes",
    current: false,
  },
  {
    name: "agent-lock",
    role: "Gives agents advisory file locks (`alock`), so several can work in one checkout without overwriting each other.",
    siteUrl: "https://agent-lock.dev",
    repositoryUrl: "https://github.com/kigster/agent-lock",
    current: false,
  },
] as const;
