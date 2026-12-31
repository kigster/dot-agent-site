/**
 * The film on the drafts of the home page: a terminal where the commands run,
 * and a map where an arrow appears whenever a command connects two places.
 */
import { filterSkills } from "../lib/skillFilter";
import { startingConfigurations } from "./startingConfigurations";

const repository = "you/my-agents";
const address = `git@github.com:${repository}`;

/** What `dota configure` offers, and what the film marks. */
export const filmPicks = ["Ruby", "Claude Code", "Codex"] as const;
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
  /** What is typed; a line without a command is what the command answers. */
  command?: string;
  answer?: string;
}

export const filmScenes = {
  gem: [{ command: "gem install dot-agent" }, { answer: "Successfully installed dot-agent" }],
  generate: [
    { command: "dota local generate my-agents" },
    { answer: "✓ ~/.config/dot-agent/profile, your profile" },
    { answer: `✓ github.com/${repository}, private` },
  ],
  push: [
    { command: "dota local commit" },
    { command: "dota local push" },
    { answer: `✓ your choices are in github.com/${repository}` },
  ],
  install: [
    { command: "dota install" },
    { answer: "✓ skills and plugins copied into ~/.agents" },
    { answer: "✓ ~/.claude/CLAUDE.md -> ../.agents/AGENTS.md" },
    { answer: "✓ ~/.claude/skills -> ../.agents/skills" },
    { answer: "✓ ~/.claude/plugins -> ../.agents/plugins" },
    { answer: "✓ ~/.codex/AGENTS.md -> ../.agents/AGENTS.md" },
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
      "dota local commit",
      "dota local push",
      "dota install",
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
  agents: { name: "~/.agents", note: "real copies", holds: ["AGENTS.md", "skills/", "plugins/"] },
  claude: { name: "~/.claude", note: "Claude Code" },
  codex: { name: "~/.codex", note: "Codex" },
  another: { name: "~/.agents", note: "any other machine: the same skills, at the same commits" },
} as const;

/** The arrows, by the place each leaves and the place it reaches. */
export const filmArrows = {
  creates: "creates",
  push: "push",
  install: "install",
  claude: "symlink",
  codex: "symlink",
  clone: "clone",
} as const;

export const filmCaption =
  "Codex reads the shared skills by itself. Hooks have a command of their own, `dota hooks`.";
