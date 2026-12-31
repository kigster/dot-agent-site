/**
 * Every page of the site, in reading order. The navigation, the previous and
 * next links, titles, descriptions, breadcrumbs and llms.txt all come from
 * this list.
 *
 * Compact link previews show the title and about 25 characters of the
 * description on one line, so both start with the point.
 */
export const pageGroups = [
  { id: "profile", label: "Your profile" },
  { id: "install", label: "Install" },
  { id: "when", label: "When to run what" },
  { id: "commands", label: "Commands" },
] as const;

export type PageGroupId = (typeof pageGroups)[number]["id"];

export interface Page {
  path: string;
  /** Its name in menus, and on the links that lead to it. */
  label: string;
  /** Its h1. */
  heading: string;
  /** What search engines and link previews show. */
  title: string;
  description: string;
  /** The menu it belongs to; a page without one stands by itself. */
  group?: PageGroupId;
}

export const pages: readonly Page[] = [
  {
    path: "/",
    label: "Home",
    heading: "Your coding agents. Exactly how you like them. Everywhere.",
    title: "dot-agent: dotfiles for your AI coding agents",
    description:
      "Set up Claude Code, Codex and other coding agents the same way on every machine: skills, plugins and AGENTS.md from one private Git repository.",
  },
  {
    path: "/why",
    label: "Why",
    heading: "The problem",
    title: "Why coding agents drift apart | dot-agent",
    description:
      "Skills go stale on one machine, sources are forgotten, and a sync script overwrites your edits. What goes wrong with coding agents, and what dota does.",
  },
  {
    path: "/profile",
    label: "What it holds",
    heading: "What a private profile holds",
    title: "What a private dota profile holds | dot-agent",
    description:
      "A dota profile is a private Git repository with your configuration, AGENTS.md, context, skills, plugins and hooks. Every file in it, and what it is for.",
    group: "profile",
  },
  {
    path: "/starting-points",
    label: "Starting points",
    heading: "A starting point you make your own",
    title: "Starting configurations for coding agents | dot-agent",
    description:
      "Start dota from a configuration for Ruby, Python, JavaScript, Rust, Go, C++, Claude Code, Codex or Gemini, from a minimal one, or choose block by block.",
    group: "profile",
  },
  {
    path: "/context",
    label: "About you",
    heading: "Then tell your agents who you are",
    title: "Tell coding agents who you are | dot-agent",
    description:
      "dota configure opens three context files in your editor: about you, how you like to work, and names to keep out. dota install gives them to every agent.",
    group: "profile",
  },
  {
    path: "/configuration",
    label: "Configuration file",
    heading: "One file says what to install",
    title: "One YAML file for agents and skills | dot-agent",
    description:
      "One configuration.yml lists the coding agents, executables, skill sources and hooks for every machine. An annotated extract with three skill sources.",
    group: "profile",
  },
  {
    path: "/skills",
    label: "Skill filters",
    heading: "What the filters keep",
    title: "Install only the skills you want | dot-agent",
    description:
      "Take some skills from a repository and leave the rest. See include_skills and exclude_skills decide, name by name, what reaches Claude Code and Codex.",
    group: "profile",
  },
  {
    path: "/instructions",
    label: "Instructions",
    heading: "Write your instructions once.",
    title: "One AGENTS.md for every coding agent | dot-agent",
    description:
      "Claude Code, Codex, Amp, opencode and Antigravity all read one AGENTS.md: dota merges yours with its defaults and links each agent's file to it.",
    group: "profile",
  },
  {
    path: "/hooks",
    label: "Hooks",
    heading: "Declare a hook once",
    title: "One hook for Claude Code, Codex and Grok | dot-agent",
    description:
      "Declare a hook once in your profile, and dota hooks adds it to Claude Code, Codex and Grok beside your own settings. Amp, opencode and Pi get a plugin.",
    group: "profile",
  },
  {
    path: "/install",
    label: "First machine",
    heading: "Get started on your first machine",
    title: "Install dota on your first machine | dot-agent",
    description:
      "Install the dot-agent gem, create your private profile, choose what it installs, look at a dry run, then set up your coding agents. Five lines to copy.",
    group: "install",
  },
  {
    path: "/machines",
    label: "Every other machine",
    heading: "On every machine after that",
    title: "The same coding agents on every machine | dot-agent",
    description:
      "Install the gem, clone your private profile and run dota install. Your laptop, desktop and build box get the same agents, skills and instructions.",
    group: "install",
  },
  {
    path: "/install-steps",
    label: "What install does",
    heading: "What dota install does",
    title: "What dota install does | dot-agent",
    description:
      "Follow one dota install from your private profile to every agent: it installs what is missing, assembles the sources, copies them and links them.",
    group: "install",
  },
  {
    path: "/install-details",
    label: "Each step in detail",
    heading: "Each install step in detail",
    title: "The four steps of dota install | dot-agent",
    description:
      "Where dota install gets each installer and commit, which files it saves before it replaces them, which flags change that, and what it does on failure.",
    group: "install",
  },
  {
    path: "/updates",
    label: "Skills you have",
    heading: "What happens to a skill you already have",
    title: "How dota updates installed skills | dot-agent",
    description:
      "dota install leaves a skill you already have, dota refresh moves it to its newest commit, and --overwrite saves your edited copy before replacing it.",
    group: "install",
  },
  {
    path: "/lifecycle",
    label: "Setting up",
    heading: "Which command to run, and when",
    title: "Which dota command to run, and when | dot-agent",
    description:
      "Set up one machine, push your profile, and clone it on the others. The dota commands for your first machine and for every other one, drawn as a flow.",
    group: "when",
  },
  {
    path: "/everyday",
    label: "Something changes",
    heading: "When something changes",
    title: "When skills or settings change | dot-agent",
    description:
      "A source has new commits, your configuration changes, or another machine needs that change. The dota commands for each, drawn as a flow and ready to copy.",
    group: "when",
  },
  {
    path: "/review-cycle",
    label: "A pull request",
    heading: "From an issue to the merge",
    title: "Review labels for pull requests | dot-agent",
    description:
      "pr-review-labels marks where a pull request is, from the first review to the merge, so people and coding agents pick up where the last one stopped.",
    group: "when",
  },
  {
    path: "/existing-skills",
    label: "You already have skills",
    heading: "You already have skills",
    title: "Bring the skills you already have | dot-agent",
    description:
      "dota local gather copies the skills and plugins you already have into your private profile, so every machine gets them. The originals stay in place.",
    group: "when",
  },
  {
    path: "/leaving",
    label: "You stop using dota",
    heading: "You stop using dota",
    title: "Remove dota from a machine | dot-agent",
    description:
      "dota local remove lists what dota installed, asks, then takes it out with its links, its hooks and the local profile. It keeps every file you edited.",
    group: "when",
  },
  {
    path: "/start-clean",
    label: "You want to start clean",
    heading: "You want to start clean",
    title: "Start clean with dota local purge | dot-agent",
    description:
      "dota local purge deletes the skills and plugins dota did not install. List them first, keep a backup, and read what you still lose even with one.",
    group: "when",
  },
  {
    path: "/commands",
    label: "Overview",
    heading: "Commands",
    title: "dota commands: overview and flags | dot-agent",
    description:
      "Who runs dota, the flags every command takes, what changed since 1.0.1, and the four concept commands that explain and draw how it fits together.",
    group: "commands",
  },
  {
    path: "/commands/profile",
    label: "Your private profile",
    heading: "Your private profile",
    title: "dota local: generate, push, pull, clone | dot-agent",
    description:
      "Create your private profile, commit and push it, pull it, or clone it to another machine: dota local generate, commit, push, pull and clone explained.",
    group: "commands",
  },
  {
    path: "/commands/skills-on-disk",
    label: "Gather, purge, remove",
    heading: "Gather, purge and remove",
    title: "dota local: gather, purge and remove | dot-agent",
    description:
      "What dota local gather copies, what dota local purge deletes for good, what dota local remove takes off a machine, and what each of them keeps.",
    group: "commands",
  },
  {
    path: "/commands/environment",
    label: "Agentic environment",
    heading: "Manage agentic environment",
    title: "dota install, refresh, list and hooks | dot-agent",
    description:
      "The dota commands that manage a machine's agentic environment: install, refresh, list, agents, executables and hooks, with what each one does.",
    group: "commands",
  },
  {
    path: "/commands/configuration",
    label: "Configuration, other",
    heading: "Configuration, and the rest",
    title: "dota configure, validate, examples | dot-agent",
    description:
      "Write and check the configuration with dota configure, dota config validate and dota examples, and get the version or a shell completion script.",
    group: "commands",
  },
  {
    path: "/commands/in-your-agent",
    label: "In your agent",
    heading: "In your agent",
    title: "Slash commands for dota | dot-agent",
    description:
      "Run dota from inside Claude Code: slash commands to generate a profile, install, refresh, list and draw how it works, and to move a pull request along.",
    group: "commands",
  },
  {
    path: "/family",
    label: "Three gems",
    heading: "Three gems that work together",
    title: "dot-agent, openlanes and agent-lock | dot-agent",
    description:
      "dot-agent sets up coding agents on each machine, openlanes drives a team of them from spec to pull request, and agent-lock keeps them off each other.",
  },
];

/** `/commands/` and `/commands` are one page. */
const normal = (path: string) => path.replace(/(.)\/$/, "$1");

export function pageAt(path: string): Page {
  const page = pages.find((candidate) => candidate.path === normal(path));
  if (!page) throw new Error(`No page at ${path} in src/data/pages.ts`);
  return page;
}

/** The pages before and after one, in reading order. */
export function neighbours(page: Page): { previous?: Page; next?: Page } {
  const index = pages.indexOf(page);
  return { previous: pages[index - 1], next: pages[index + 1] };
}

/** Home, the pages above it in its address, then itself. */
export const trail = (page: Page): Page[] =>
  pages.filter(
    ({ path }) => path === "/" || path === page.path || page.path.startsWith(`${path}/`),
  );

/**
 * The site was one page, and links to its sections are out there. A server
 * never sees the part after `#`, so the home page sends them on.
 */
export const oldAnchors: Readonly<Record<string, string>> = {
  drift: "/why",
  configuration: "/configuration",
  "starting-points": "/starting-points",
  install: "/install",
  "get-started": "/install",
  "install-steps": "/install-steps",
  lifecycle: "/lifecycle",
  hooks: "/hooks",
  commands: "/commands",
  family: "/family",
};
