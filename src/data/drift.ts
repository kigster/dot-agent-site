/** The README's problem statement, row by row, with what dota does about each. */
export const driftRows = [
  {
    problem: "A skill is updated on one machine and stale on another.",
    answer:
      "Every machine installs from the same private profile, at the commits it records. `dota refresh` moves them to the newest.",
  },
  {
    problem: "Nobody remembers which repository a skill came from.",
    answer:
      "Each copy in `~/.agents` keeps a record of its source. `dota list` shows every source and what it installed.",
  },
  {
    problem: "Dropping a source leaves its skills behind.",
    answer:
      "Tighten a filter or delete a source, and the next `dota install` removes what it installed before and no longer installs.",
  },
  {
    problem: "A sync script overwrites the skill you edited.",
    answer:
      "A copy you edited is left alone and reported. Only `--overwrite` replaces it, after saving it under `~/.agents/.backups`.",
  },
  {
    problem: "Your personal instructions end up in tools you meant to share.",
    answer:
      "The gem ships nothing personal. Your instructions, context and own skills live in your private profile, a git repository.",
  },
] as const;
