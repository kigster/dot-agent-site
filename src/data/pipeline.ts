/**
 * The stages the install diagram animates, from the profile to every agent.
 * Stage n (1–4) matches step n of `installSteps`.
 */
export const pipelineStages = [
  {
    step: 0,
    title: "Your private profile",
    place: "config/configuration.yml",
    items: ["agents:", "executables:", "sources:"],
  },
  {
    step: 1,
    title: "Installs",
    place: "missing agents and executables",
    items: ["claude", "codex", "opencode", "openlanes", "agent-lock"],
  },
  {
    step: 2,
    title: "Assembles",
    place: "~/.local/share/dot-agent",
    items: [".sources/google-cloud-data", ".sources/ruby-marketplace", "skills/", "plugins/"],
  },
  {
    step: 3,
    title: "Copies",
    place: "~/.agents",
    items: ["AGENTS.md", "skills/", "plugins/", "context/", "bin/"],
  },
  {
    step: 4,
    title: "Links",
    place: "every agent's directory",
    items: [
      "~/.claude/CLAUDE.md",
      "~/.claude/skills",
      "~/.codex/AGENTS.md",
      "~/.config/opencode/AGENTS.md",
    ],
  },
] as const;
