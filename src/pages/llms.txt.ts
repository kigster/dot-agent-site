import type { APIRoute } from "astro";
import { commandGroups } from "../data/commands";
import { homeMeta } from "../data/seo";
import { hero, site } from "../data/site";

/**
 * A short map for coding agents, in the format of https://llmstxt.org.
 * Search engines do not use it; an agent asked about dota can.
 */
const text = `# ${site.gemName}

> ${homeMeta.description}

${hero.lead}

\`${site.executable}\` is the command of the Ruby gem \`${site.gemName}\` (Ruby 4.0 or newer). Install it with \`${site.installCommand}\`. People run ${site.executable}; coding agents do not.

## Documentation

- [README](${site.readmeUrl}): the problem, how to start, and every breaking change
- [CONFIGURATION.md](${site.configurationDocsUrl}): every key of the configuration file
- [Website](${site.url}/): the same in pictures, with what to run in each situation

## Links

- [Source](${site.repositoryUrl})
- [Gem](${site.rubygemsUrl})
- [Issues](${site.issuesUrl})

## Commands

${commandGroups
  .flatMap(({ commands }) => commands)
  .map(({ command, meaning }) => `- \`${command}\`: ${meaning}`)
  .join("\n")}
`;

export const GET: APIRoute = () =>
  new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
