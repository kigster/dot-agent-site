/** The hero headline, one sentence per line. */
export const headline = ["Your coding agents.", "Exactly how you like them.", "Everywhere."];

export const site = {
  /**
   * The site's one address. Canonical links, Open Graph tags, the sitemap,
   * robots.txt and the structured data all derive from it. www redirects here.
   */
  url: "https://dota.gent",
  name: "dota.gent",
  gemName: "dot-agent",
  executable: "dota",
  installCommand: "gem install dot-agent",
  repositoryUrl: "https://github.com/kigster/dot-agent",
  readmeUrl: "https://github.com/kigster/dot-agent#readme",
  configurationDocsUrl: "https://github.com/kigster/dot-agent/blob/main/CONFIGURATION.md",
  issuesUrl: "https://github.com/kigster/dot-agent/issues",
  rubygemsUrl: "https://rubygems.org/gems/dot-agent",
  author: "Konstantin Gredeskoul",
  authorUrl: "https://kig.re/",
  authorGitHubUrl: "https://github.com/kigster",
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
  lead: "dota helps you build, customize, and maintain a consistent, reproducible AI coding environment across one or many machines. If you're particular about which skills, plugins, instructions, and executables are available to your coding agents, dota is for you.",
  guide: "Explore the setup",
  linksTitle: "Write your instructions once.",
  linksLead:
    "Add your preferences to config/AGENTS.md in your profile. dota merges them with its defaults and links each agent’s instructions to the same file.",
  start: "Installation guide",
  sample: "Example profile",
  steps: [
    {
      label: "Generate",
      command: "dota local generate my-agents",
      title: "Create your private repo",
      details: "dota creates your profile and publishes it as a private GitHub repository.",
      rows: ["config/AGENTS.md", "context/", "src/skills"],
    },
    {
      label: "Configure",
      command: "dota configure",
      title: "Make it yours",
      details:
        "Start from a configuration for your language or your agent, or choose block by block.",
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
      command: "dota local clone git@github.com:you/my-agents\ndota install",
      title: "Bring it to another machine",
      details: "With the gem installed, clone your profile and install it again.",
      rows: ["Same agents and tools", "Same skills and plugins", "Same instructions"],
    },
  ],
};

export const demo = { title: "dota in action", label: "Download the terminal recording" };
