import { filterSkills, regexParts, regexPieces, type SkillFilters } from "../lib/skillFilter";

/**
 * The three sources from the configuration extract, each with a list of
 * skill names the source might offer. The bundled names are the gem's own,
 * the others are illustrative; the filters are those of the extract, and they run for real at build time.
 */
const demos = [
  {
    id: "google-cloud-data",
    repository: "github.com/google/skills",
    path: "skills/cloud",
    filterKey: "include_skills" as const,
    filters: {
      include: "/\\A(bigquery-|dbt-|cloud-databases-onboarding\\z)/",
    },
    agents: "every agent",
    candidates: [
      "bigquery-sql-tuning",
      "cloud-run-deploy",
      "dbt-model-review",
      "gke-autopilot",
      "datalineage-explorer",
      "cloud-databases-onboarding",
      "cloud-databases-onboarding-legacy",
      "spanner-schema-design",
      "google-cicd-pipeline-design",
    ],
  },
  {
    id: "ruby-marketplace",
    repository: "github.com/hoblin/claude-ruby-marketplace",
    path: "plugins",
    filterKey: "include_skills" as const,
    filters: { include: "/\\A(rspec|activerecord)\\z/" },
    agents: "Claude only",
    candidates: ["rspec", "rspec-rails-upgrade", "activerecord", "sidekiq-jobs", "hotwire"],
  },
  {
    id: "bundled",
    repository: "the dot-agent gem",
    path: "resources/skills",
    filterKey: "exclude_skills" as const,
    filters: { exclude: "/\\Apython-conventions\\z/" },
    agents: "every agent",
    candidates: [
      "cleanup-worktrees",
      "multi-agent-work",
      "ruby-conventions",
      "python-conventions",
      "markdown-conventions",
    ],
  },
] satisfies Array<{
  id: string;
  repository: string;
  path: string;
  filterKey: "include_skills" | "exclude_skills";
  filters: SkillFilters;
  agents: string;
  candidates: string[];
}>;

export const filterDemos = demos.map((demo) => {
  const literal = demo.filters.include ?? demo.filters.exclude ?? "";
  return {
    ...demo,
    literal,
    regexPieces: regexPieces(regexParts(literal)),
    outcomes: filterSkills(demo.candidates, demo.filters),
  };
});

export type FilterDemo = (typeof filterDemos)[number];
