/**
 * Draws the picture GitHub shows for links to the gem's repository. GitHub has
 * no API for it: the owner uploads the file under Settings, Social preview.
 */
import { writeFile } from "node:fs/promises";
import { gitHubCard } from "../src/data/seo";
import { socialCardPng } from "../src/lib/images/socialCard";

await writeFile(gitHubCard.file, await socialCardPng(gitHubCard.width, gitHubCard.height));
console.log(`Wrote ${gitHubCard.file}`);
