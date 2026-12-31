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

/** What the home page promises, in the order of the setup. */
export const promises = [
  {
    title: "The same install, every time",
    text: "`dota` gives your coding agents curated skills and plugins. Your profile records the commit of every skill repository, so each machine gets the same.",
  },
  {
    title: "The best of the best for each stack",
    text: "Picked for Ruby, Python, JS/TS, Rust, Go and C++. You choose which to keep.",
  },
  {
    title: "A private repo that is yours",
    text: "`dota` creates it on your GitHub account, and your configuration lives there.",
  },
  {
    title: "Then any machine",
    text: "Pull your repo, run `dota install`, and that machine matches.",
  },
] as const;

export const summary =
  "dota helps you build, customize, and maintain a consistent, reproducible AI coding environment across one or many machines. If you're particular about which skills, plugins, instructions, and executables are available to your coding agents, dota is for you.";

export const instructionsLead =
  "Add your preferences to config/AGENTS.md in your profile. dota merges them with its defaults and links each agent’s instructions to the same file.";

export const start = { label: "Installation guide", needs: "Ruby 4.0+" } as const;
