/**
 * The skills the gem's starting configurations install, stack by stack, read
 * from its `resources/configurations/*.yml` and `configuration.example.yml`.
 * A name ending in `*` is a family that a filter keeps.
 */
export interface SkillSource {
  /** The repository on GitHub, as `owner/name`. */
  repository: string;
  skills: readonly string[];
}

export interface Stack {
  name: string;
  /** Its `--flow` value. */
  flow: string;
  sources: readonly SkillSource[];
}

const own = (...skills: string[]): SkillSource => ({ repository: "kigster/dot-agent", skills });

/** The languages, each with the sources of its configuration. */
export const stacks: readonly Stack[] = [
  {
    name: "Ruby",
    flow: "ruby",
    sources: [
      own(
        "ruby-conventions",
        "ruby-rspec-conventions",
        "ruby-cli-tools",
        "rails-credentials-structure",
      ),
      { repository: "hoblin/claude-ruby-marketplace", skills: ["activerecord"] },
    ],
  },
  {
    name: "Python",
    flow: "python",
    sources: [
      { repository: "astral-sh/agent-plugins", skills: ["uv", "ruff", "ty"] },
      { repository: "pydantic/skills", skills: ["pydantic", "building-pydantic-ai-agents"] },
      own("python-conventions"),
    ],
  },
  {
    name: "JS/TS",
    flow: "javascript",
    sources: [
      {
        repository: "vercel-labs/agent-skills",
        skills: ["react-best-practices", "composition-patterns", "web-design-guidelines"],
      },
      { repository: "anthropics/skills", skills: ["webapp-testing"] },
      own("project-justfile"),
    ],
  },
  {
    name: "Rust",
    flow: "rust",
    sources: [
      { repository: "leonardomso/rust-skills", skills: ["rust-skills"] },
      { repository: "google/rust-skills", skills: ["avoiding_unsafe_rust"] },
      own("project-justfile"),
    ],
  },
  {
    name: "Go",
    flow: "go",
    sources: [
      { repository: "spf13/go-skills", skills: ["go"] },
      {
        repository: "samber/cc-skills-golang",
        skills: ["golang-concurrency", "golang-troubleshooting"],
      },
      own("project-justfile"),
    ],
  },
  {
    name: "C++",
    flow: "cpp",
    sources: [
      { repository: "trailofbits/skills", skills: ["modern-cpp"] },
      { repository: "SpecterOps/skills", skills: ["cpp-core-guidelines"] },
      own("project-justfile"),
    ],
  },
];

/** What the configurations for an agent, and the complete one, add to those. */
const others: readonly SkillSource[] = [
  { repository: "anthropics/skills", skills: ["skill-creator", "mcp-builder"] },
  { repository: "openai/plugins", skills: ["agents-sdk"] },
  { repository: "google-gemini/gemini-skills", skills: ["gemini-api-dev"] },
  {
    repository: "google/skills",
    skills: [
      "bigquery-*",
      "dbt-*",
      "datalineage-*",
      "cloud-databases-onboarding",
      "google-cicd-pipeline-design",
    ],
  },
  own("multi-agent-work", "pr-review-cycle", "cleanup-worktrees", "markdown-conventions"),
];

/** Every repository once, with all the skills any configuration takes from it. */
export function mergeSources(sources: readonly SkillSource[]): SkillSource[] {
  const skillsOf = new Map<string, Set<string>>();
  for (const { repository, skills } of sources) {
    const known = skillsOf.get(repository) ?? new Set<string>();
    skills.forEach((skill) => known.add(skill));
    skillsOf.set(repository, known);
  }
  return [...skillsOf].map(([repository, skills]) => ({ repository, skills: [...skills] }));
}

export const skillSources = mergeSources([...stacks.flatMap(({ sources }) => sources), ...others]);

export const skillSourcesLabel = "Pick and Choose Best Skills from...";
