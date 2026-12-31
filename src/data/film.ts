/**
 * The film on the home page: a terminal where the commands run,
 * and a map where an arrow appears whenever a command connects two places.
 */
import { filterSkills } from "../lib/skillFilter";
import { startingConfigurations } from "./startingConfigurations";

const repository = "you/my-agents";
const address = `git@github.com:${repository}`;

/** What `dota configure` offers, and what the film marks. */
export const filmPicks = ["Ruby", "Claude Code", "Codex", "Gemini Neon"] as const;
export const filmChoices = startingConfigurations
  .filter(({ flow }) => !["minimal", "curated", "manual"].includes(flow))
  .map(({ term, meaning }) => ({
    term,
    meaning: meaning.replaceAll("`", ""),
    picked: (filmPicks as readonly string[]).includes(term),
  }));

/** The source the Claude Code configuration brings, as the gem ships it. */
const filter = "/\\A(skill-creator|mcp-builder)\\z/";
export const filmConfiguration = {
  path: "config/configuration.yml",
  code: [
    "sources:",
    "  - name: anthropic",
    "    type: skills",
    "    repo: https://github.com/anthropics/skills",
    "    path: skills",
    `    include_skills: ${filter}`,
  ],
  /** Some of the skills in that repository, through the filter for real. */
  outcomes: filterSkills(["docx", "mcp-builder", "pdf", "skill-creator", "xlsx"], {
    include: filter,
  }),
};

export interface FilmLine {
  /** What is typed, what it answers, or what the film says about it: one of the three. */
  command?: string;
  answer?: string;
  says?: string;
  /** The agent whose folder gets the link this answer tells of. */
  agent?: AgentName;
}

/** The agents' own folders on the map, in the order they are linked. */
export const agentFolders = {
  claude: "~/.claude",
  codex: "~/.codex",
  gemini: "~/.gemini",
  opencode: "~/.config/opencode",
  amp: "~/.config/amp",
} as const;

export type AgentName = keyof typeof agentFolders;

export const filmScenes = {
  gem: [{ command: "gem install dot-agent" }, { answer: "Successfully installed dot-agent" }],
  generate: [
    { command: "dota local generate my-agents" },
    { answer: "✓ ~/.config/dot-agent/profile, your profile" },
    { answer: `✓ github.com/${repository}, private` },
  ],
  push: [
    { command: "dota local commit && dota local push" },
    { answer: `✓ your choices are in github.com/${repository}` },
  ],
  install: [
    { command: "dota install" },
    { answer: "✓ skills and plugins copied into ~/.agents" },
    {
      says: "Then we symlink to them from your coding agents' configuration folders: each skill, plugin and AGENTS.md.",
    },
    { answer: "✓ ~/.claude/CLAUDE.md -> ../.agents/AGENTS.md", agent: "claude" },
    { answer: "✓ ~/.claude/skills -> ../.agents/skills", agent: "claude" },
    { answer: "✓ ~/.claude/plugins -> ../.agents/plugins", agent: "claude" },
    { answer: "✓ ~/.codex/AGENTS.md -> ../.agents/AGENTS.md", agent: "codex" },
    { answer: "✓ ~/.gemini/AGENTS.md -> ../.agents/AGENTS.md", agent: "gemini" },
    { answer: "✓ ~/.config/opencode/AGENTS.md -> ../../.agents/AGENTS.md", agent: "opencode" },
    { answer: "✓ ~/.config/AGENTS.md -> ../.agents/AGENTS.md, for Amp", agent: "amp" },
  ],
  hooks: [
    { says: "Your hooks go into each agent's own settings." },
    { command: "dota hooks --typescript" },
    { answer: "✓ added for Claude Code, Codex, opencode and Amp" },
  ],
  another: [
    { command: "gem install dot-agent" },
    { command: `dota local clone ${address}` },
    { command: "dota install" },
    { answer: "✓ the same skills, at the same commits" },
  ],
} satisfies Record<string, FilmLine[]>;

/** Everything that was typed: what stays on the screen, and all there is without motion. */
export const filmTranscript = [
  {
    machine: "Your first machine",
    commands: [
      "gem install dot-agent",
      "dota local generate my-agents",
      "dota configure",
      "dota local commit && dota local push",
      "dota install",
      "dota hooks --typescript",
    ],
  },
  {
    machine: "Any other machine",
    commands: [`dota local clone ${address}`, "dota install"],
  },
] as const;

export const filmMap = {
  gem: { name: "dot-agent", note: "the gem" },
  profile: { name: "…/dot-agent/profile", note: "your configuration" },
  github: { name: repository, note: "private on GitHub" },
  agents: {
    name: "~/.agents",
    note: "real copies",
    holds: ["AGENTS.md", "skills/", "plugins/", "context/"],
  },
  another: { name: "~/.agents", note: "the same, on any other machine" },
} as const;

/** The arrows between those places. The one from each agent's folder is a symlink. */
export const filmArrows = {
  creates: "creates",
  push: "push",
  install: "install",
  clone: "clone",
} as const;
export const symlinksLabel = "symlinks";

export const filmCaption =
  "Codex, Gemini, opencode and Amp read the shared skills in `~/.agents` directly.";
