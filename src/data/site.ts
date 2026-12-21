/** The hero headline, one sentence per line. */
export const headline = [
  "Your coding agents, skills, plugins, tools.",
  "Exactly how you like them.",
  "Everywhere.",
];

export const site = {
  name: "dota.gent",
  gemName: "dot-agent",
  executable: "dota",
  title: `dot-agent: ${headline.join(" ")}`,
  description:
    "dota installs your coding agents, the skills and plugins you chose, and links every agent's instructions to one AGENTS.md. Clone your private profile on the next machine and it matches.",
  repositoryUrl: "https://github.com/kigster/dot-agent",
  readmeUrl: "https://github.com/kigster/dot-agent#readme",
  configurationDocsUrl: "https://github.com/kigster/dot-agent/blob/main/CONFIGURATION.md",
  issuesUrl: "https://github.com/kigster/dot-agent/issues",
  rubygemsUrl: "https://rubygems.org/gems/dot-agent",
  author: "Konstantin Gredeskoul",
  authorUrl: "https://kig.re/",
  copyrightYear: 2026,
  status: {
    version: "0.0.1",
    summary:
      "dot-agent is under construction. Version 0.0.1 only reserves the name; this page describes the gem it is being built into.",
  },
} as const;

export const navigation = [
  { label: "Why", href: "#drift" },
  { label: "Configuration", href: "#configuration" },
  { label: "Install", href: "#get-started" },
  { label: "Commands", href: "#commands" },
] as const;
