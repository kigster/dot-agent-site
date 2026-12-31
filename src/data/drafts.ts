/** Two drafts of a new home page, to compare with the one at `/`. One of them stays, or none. */
export const promises = [
  {
    title: "The same install, every time",
    text: "Your profile records the commit of every skill repository, so each machine gets the same curated skills and plugins.",
  },
  {
    title: "The best of the best for each stack",
    text: "We picked the skills for Ruby, Python, JS/TS, Rust, Go and C++. You choose which to keep.",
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

export const drafts = {
  a: {
    title: "Draft A of the home page | dota.gent",
    description: "A draft of the home page: the headline, four promises and the film.",
  },
  b: {
    title: "Draft B of the home page | dota.gent",
    description: "A draft of the home page: the film across the page and a picker of stacks.",
    heading: "The best skills for your stack, in a private repo that is yours.",
    lead: "dota gives every coding agent the same curated skills and plugins, at the same commits. Pull your repo on any machine, run `dota install`, and it matches.",
    stacksHeading: "The best of the best for your stack",
  },
} as const;
