import type { APIRoute } from "astro";
import { commandGroups, slashCommands } from "../data/commands";
import { pages } from "../data/pages";
import { site, summary } from "../data/site";

/**
 * A short map for coding agents, in the format of https://llmstxt.org.
 * Search engines do not use it; an agent asked about dota can.
 */
const text = `# ${site.gemName}

> ${pages[0].description}

${summary}

\`${site.executable}\` is the command of the Ruby gem \`${site.gemName}\` (Ruby 4.0 or newer). Install it with \`${site.installCommand}\`. People run ${site.executable}, in a terminal or through the slash commands below in their agent.

## Documentation

- [README](${site.readmeUrl}): the problem, how to start, and every breaking change
- [CONFIGURATION.md](${site.configurationDocsUrl}): every key of the configuration file

## Pages of this site

${pages
  .slice(1)
  .map(({ path, heading, description }) => `- [${heading}](${site.url}${path}): ${description}`)
  .join("\n")}

## Links

- [Source](${site.repositoryUrl})
- [Gem](${site.rubygemsUrl})
- [Issues](${site.issuesUrl})

## Commands

${[...commandGroups, slashCommands]
  .flatMap(({ commands }) => commands)
  .map(({ command, meaning }) => `- \`${command}\`: ${meaning}`)
  .join("\n")}
`;

export const GET: APIRoute = () =>
  new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
