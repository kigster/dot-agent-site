import { relativeSymlinkTarget } from "../lib/symlinks";
import { merge, upcoming } from "./upcoming";

export interface InstructionFile {
  path: string;
  reader: string;
}

export const instructionsTarget = "~/.agents/AGENTS.md";

/** The private profile whose AGENTS.md is appended to the gem's generic instructions. */
export const instructionsProfile = {
  path: "~/.config/dot-agent/profile",
  note: "Your custom AGENTS.md is appended.",
  /** The label on the line from the profile into the target. */
  action: "merge",
};

/** Every agent's global instructions file, each a relative symlink to one AGENTS.md. */
export const shippedInstructionFiles: readonly InstructionFile[] = [
  { path: "~/AGENTS.md", reader: "the agents.md convention" },
  { path: "~/.claude/CLAUDE.md", reader: "Claude Code" },
  { path: "~/.codex/AGENTS.md", reader: "Codex" },
  { path: "~/.config/AGENTS.md", reader: "Amp" },
  { path: "~/.config/opencode/AGENTS.md", reader: "opencode" },
  { path: "~/.config/agents/AGENTS.md", reader: "agents.md #91" },
];

export const instructionLinks = merge(
  shippedInstructionFiles,
  upcoming.flatMap((change) => change.instructionFiles ?? []),
  "path",
).map((link) => ({
  ...link,
  target: relativeSymlinkTarget(link.path, instructionsTarget),
}));
