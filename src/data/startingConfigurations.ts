export interface StartingConfiguration {
  /** Its name in the menu. */
  term: string;
  /** Its `--flow` value. */
  flow: string;
  meaning: string;
}

/** The configurations `dota configure` offers, from the gem's README. */
export const startingConfigurations: readonly StartingConfiguration[] = [
  { term: "Ruby", flow: "ruby", meaning: "The gem's Ruby skills, and one for Active Record" },
  {
    term: "Python",
    flow: "python",
    meaning: "`uv`, the gem's Python skill, and skills for uv, ruff, ty and Pydantic",
  },
  {
    term: "JS/TS",
    flow: "javascript",
    meaning: "Skills for React and interface review, and browser tests",
  },
  {
    term: "Rust",
    flow: "rust",
    meaning: "`rustup`, and skills for idiomatic Rust and for writing less unsafe code",
  },
  {
    term: "Go",
    flow: "go",
    meaning: "Skills for current Go, concurrency, and debugging with pprof",
  },
  { term: "C++", flow: "cpp", meaning: "Skills for C++20 to 26 and the C++ Core Guidelines" },
  {
    term: "Claude Code",
    flow: "claude-code",
    meaning:
      "Claude Code, `agent-lock`, and skills for sub-agents, reviews, and writing skills and MCP servers",
  },
  {
    term: "Codex",
    flow: "codex",
    meaning: "Codex CLI, and skills for pull requests, Markdown and OpenAI's Agents SDK",
  },
  {
    term: "Gemini Neon",
    flow: "gemini-neon",
    meaning: "Google's Antigravity CLI (`agy`), and a skill for the Gemini API",
  },
  { term: "Minimal", flow: "minimal", meaning: "Nothing but the instructions and your context" },
  { term: "Complete", flow: "curated", meaning: "Everything in the example configuration" },
  {
    term: "Select manually",
    flow: "manual",
    meaning: "What you choose from the complete one, block by block",
  },
];

/** The context files `dota configure` opens in the editor, one by one. */
export const contextTemplates = [
  "context/about-me.md",
  "context/how-i-like-to-work.md",
  "context/forbidden-identities.md",
] as const;
