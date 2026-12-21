/** The hero headline, one sentence per line. */
export const headline = ["Your coding agents.", "Exactly how you like them.", "Everywhere."];

export const site = {
  name: "dota.gent",
  gemName: "dot-agent",
  executable: "dota",
  title: `dot-agent: ${headline.join(" ")}`,
  description:
    "Keep your coding agents, skills, plugins, and instructions in sync across machines with one private Git repository.",
  repositoryUrl: "https://github.com/kigster/dot-agent",
  readmeUrl: "https://github.com/kigster/dot-agent#readme",
  configurationDocsUrl: "https://github.com/kigster/dot-agent/blob/main/CONFIGURATION.md",
  issuesUrl: "https://github.com/kigster/dot-agent/issues",
  rubygemsUrl: "https://rubygems.org/gems/dot-agent",
  author: "Konstantin Gredeskoul",
  authorUrl: "https://kig.re/",
  copyrightYear: 2026,
} as const;

export const navigation = [
  { label: "Why", href: "#drift" },
  { label: "Configuration", href: "#configuration" },
  { label: "Install", href: "#get-started" },
  { label: "Commands", href: "#commands" },
] as const;

export const hero = {
  kicker: "Pick and choose coding agents, skills, plugins for your agentic needs",
  lead: "DotAgent helps you create a private Git repo for your setup. Pick your agents, skills, and plugins, add your own instructions, then install the same setup on every machine.",
  guide: "Explore the setup",
  linksTitle: "Write your instructions once.",
  linksLead:
    "Add your preferences to config/AGENTS.md in your profile. DotAgent merges them with its defaults and links each agent’s instructions to the same file.",
  start: "Installation guide",
  sample: "Example profile",
  steps: [
    {
      label: "Generate",
      command: "dota generate my-agents",
      title: "Create your private repo",
      details: "DotAgent creates your profile and publishes it as a private GitHub repository.",
      rows: ["config/AGENTS.md", "context/", "src/skills"],
    },
    {
      label: "Configure",
      command: "dota configure",
      title: "Make it yours",
      details:
        "Keep or drop each block of the configuration DotAgent ships, then pick your agents.",
      rows: [
        "Agents · Claude Code, Codex",
        "Skills · ruby-conventions, postgres-schema",
        "Executables · openlanes, agent-lock",
      ],
    },
    {
      label: "Install",
      command: "dota install",
      title: "Set up this machine",
      details: "Install your selections and give your agents a shared set of instructions.",
      rows: ["~/.agents/skills", "~/.agents/plugins", "~/.agents/AGENTS.md"],
    },
    {
      label: "Reuse",
      command: "dota checkout git@github.com:you/my-agents\ndota install",
      title: "Bring it to another machine",
      details: "With the gem installed, clone your profile and install it again.",
      rows: ["Same agents and tools", "Same skills and plugins", "Same instructions"],
    },
  ],
};

export const demo = { title: "DotAgent in action", label: "Download the terminal recording" };
