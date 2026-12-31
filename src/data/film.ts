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

/** One line of a scene: what is typed, what it answers, or what the film says about it. */
export type FilmLine =
  | { command: string; answer?: never; says?: never; agent?: never }
  /** With an agent, it tells of the link that agent's folder gets. */
  | { answer: string; agent?: AgentName; command?: never; says?: never }
  | { says: string; command?: never; answer?: never; agent?: never };

/** The agents' own folders on the map, in the order they are linked. */
export const agentFolders = {
  claude: "~/.claude",
  codex: "~/.codex",
  gemini: "~/.gemini",
  opencode: "~/.config/opencode",
  amp: "~/.config/amp",
} as const;

export type AgentName = keyof typeof agentFolders;

/** The marked agents that `dota hooks` gives hooks to; Gemini's CLI takes none. */
export const filmHookAgents = ["claude", "codex"] as const satisfies readonly AgentName[];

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
      says: "Then we symlink to them from your coding agents' configuration folders: every skill and plugin for Claude Code, AGENTS.md for all.",
    },
    { answer: "✓ ~/.claude/CLAUDE.md -> ../.agents/AGENTS.md", agent: "claude" },
    { answer: "✓ ~/.claude/skills -> ../.agents/skills", agent: "claude" },
    { answer: "✓ ~/.claude/plugins -> ../.agents/plugins", agent: "claude" },
    { answer: "✓ ~/.codex/AGENTS.md -> ../.agents/AGENTS.md", agent: "codex" },
    { answer: "✓ ~/.gemini/AGENTS.md -> ../.agents/AGENTS.md", agent: "gemini" },
    { answer: "✓ ~/.config/opencode/AGENTS.md -> ../../.agents/AGENTS.md", agent: "opencode" },
    { answer: "✓ ~/.config/AGENTS.md -> ../.agents/AGENTS.md, for Amp", agent: "amp" },
  ],
  record: [
    { says: "Your profile now holds the commit of every skill repository. Keep it:" },
    {
      answer: '? Commit your profile as "Update my dot-agent profile" and push it to origin? Yes',
    },
    { answer: `✓ pushed to github.com/${repository}` },
  ],
  hooks: [
    { says: "The hooks you declare go into each agent's own settings." },
    { command: "dota hooks" },
    { answer: "✓ added for Claude Code and Codex" },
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
      "dota hooks",
    ],
  },
  {
    machine: "Any other machine",
    commands: ["gem install dot-agent", `dota local clone ${address}`, "dota install"],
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
