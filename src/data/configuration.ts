/**
 * The configuration extract from the README, split into blocks so each
 * source can carry a margin note.
 */
export const configurationPath = "config/configuration.yml";

export const configurationBlocks = [
  {
    code: ["sources:"],
    note: "",
  },
  {
    code: [
      "  - name: google-cloud-data",
      "    type: skills",
      "    repo: https://github.com/google/skills",
      "    path: skills/cloud",
      "    include_skills: /\\A(bigquery-|dbt-|datalineage-|cloud-databases-onboarding\\z|google-cicd-pipeline-design\\z)/",
    ],
    note: "Three families of skills and two single skills from Google's repository. Filters are Ruby regular expressions matched against each name; `\\A` and `\\z` anchor a whole name.",
  },
  {
    code: [
      "  - name: ruby-marketplace",
      "    type: skills",
      "    repo: https://github.com/hoblin/claude-ruby-marketplace",
      "    path: plugins",
      "    include_skills: /\\A(rspec|activerecord)\\z/",
      "    agents: [claude]",
    ],
    note: "Two skills from a Ruby marketplace, for Claude only. A source no configured agent reads is skipped, and what it installed before is removed.",
  },
  {
    code: [
      "  - name: bundled",
      "    type: skills",
      "    bundled: true",
      "    exclude_skills: /\\Apython-conventions\\z/",
    ],
    note: "Every skill the gem ships, except one.",
  },
] as const;

/** The three lists a configuration holds. */
export const configurationLists = [
  { key: "agents:", meaning: "the coding agents and their install lines" },
  { key: "executables:", meaning: "everything else that should be on PATH" },
  {
    key: "sources:",
    meaning:
      "where skills and plugins come from: a repository, a command, a framework, the gem's own skills, or your private profile's src/",
  },
] as const;
