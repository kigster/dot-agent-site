/** Which agents `dota hooks` serves, from the gem's CONFIGURATION.md. */
export const hookAgents = [
  { term: "Claude Code", meaning: "Merged into `~/.claude/settings.json`" },
  {
    term: "Codex",
    meaning:
      "Merged into `$CODEX_HOME/hooks.json`. Codex runs a new hook only after you trust it through `/hooks`; `dota` never writes that trust",
  },
  {
    term: "Grok",
    meaning:
      "Reads Claude Code's settings by itself, so it needs nothing when Claude Code is configured. Otherwise it gets a file of its own, `$GROK_HOME/hooks/dota.json`. In an interactive session Grok runs none of your hooks until you trust the folder with `/hooks-trust`",
  },
  {
    term: "Amp, opencode 2 and Pi",
    meaning:
      "Run plugins rather than hooks. `dota hooks --typescript` generates one plugin for each that runs yours",
  },
  {
    term: "Antigravity",
    meaning:
      "None. It lets a call through on every exit code but 0, including the 2 that blocks one in Claude Code, and has its own input and tool names. A guard written for the others would block nothing there",
  },
] as const;

export const hookExample = [
  "hooks:",
  "  PreToolUse:",
  "    - matcher: Bash",
  "      hooks:",
  "        - type: command",
  "          script: src/hooks/guard.sh",
  "          timeout: 10",
] as const;

export const hookNotes = [
  "Your settings stay. `dota` merges its hooks in beside yours after a dated backup, and names every hook an agent cannot run.",
  "A later run takes back only what `dota` added and nobody edited since.",
  "Hooks run programs, so `dota install` leaves them alone. They have this command of their own.",
] as const;
