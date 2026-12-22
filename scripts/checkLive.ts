/**
 * Checks the deployed site as crawlers see it. Run `just check-live` after a
 * deploy. It only reads, sends nothing anywhere but the site, and exits 1 when
 * a check fails.
 */
import { pageAt } from "../src/data/pages";
import { socialCardPath } from "../src/data/seo";
import { site } from "../src/data/site";
import { readPageTags, sitemapLocations } from "../src/lib/pageTags";

const browser = "Mozilla/5.0 (compatible; dota.gent live check)";

/** The user agents link previews and search engines send. iMessage sends those of Facebook and X in one. */
const crawlers = {
  "Facebook, iMessage": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  X: "Twitterbot/1.0",
  LinkedIn: "LinkedInBot/1.0 (compatible; Mozilla/5.0; +http://www.linkedin.com)",
  Slack: "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  Discord: "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
  WhatsApp: "WhatsApp/2.24.6.77 A",
  Google: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bing: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
};

let failures = 0;
function report(passed: boolean, subject: string, problem: string): void {
  if (!passed) failures += 1;
  console.log(passed ? `ok    ${subject}` : `FAIL  ${subject}: ${problem}`);
}

/** Never follows a redirect: some link previews do not either. */
const get = (address: string, userAgent = browser) =>
  fetch(address, {
    redirect: "manual",
    headers: { "User-Agent": userAgent },
    signal: AbortSignal.timeout(15_000),
  });

const answer = (response: Response) =>
  [response.status, response.headers.get("location")].filter(Boolean).join(" to ");

async function checkRedirects(): Promise<void> {
  const { host } = new URL(site.url);
  const main = await get(`${site.url}/`);
  const target = main.headers.get("location") ?? "";
  report(
    main.status === 200,
    `${site.url} answers itself`,
    target.includes(`//www.${host}`)
      ? `the redirect runs the WRONG WAY, from ${host} to www.${host}. In Vercel, Settings, Domains, make ${host} the main domain and redirect www to it`
      : `it answered ${answer(main)}`,
  );
  for (const other of [`https://www.${host}/`, `http://${host}/`]) {
    const response = await get(other);
    report(
      [301, 308].includes(response.status) &&
        response.headers.get("location")?.replace(/\/$/, "") === site.url,
      `${other} redirects to ${site.url}`,
      `it answered ${answer(response)}`,
    );
  }
}

/** Links shared before the card moved still ask for its first address. */
async function checkOldCard(): Promise<void> {
  const old = `${site.url}/og/index.png`;
  const response = await get(old);
  const target = response.headers.get("location");
  report(
    [301, 308].includes(response.status) &&
      target !== null &&
      new URL(target, old).href === `${site.url}${socialCardPath}`,
    "the card's old address redirects to the card",
    `${old} answered ${answer(response)}`,
  );
}

async function checkCrawler(name: string, userAgent: string): Promise<void> {
  const page = await get(`${site.url}/`, userAgent);
  if (page.status !== 200) return report(false, `${name} reads the page`, answer(page));
  const { title, canonical, robots, meta } = readPageTags(await page.text());
  report(
    title === pageAt("/").title,
    `${name} reads the page`,
    `its title is "${title}", not the one in this checkout; is it deployed?`,
  );
  report(
    canonical === `${site.url}/`,
    `${name} sees the main address`,
    `canonical is ${canonical}`,
  );
  report(
    !`${robots} ${page.headers.get("x-robots-tag")}`.includes("noindex"),
    `${name} may index it`,
    "the page says noindex",
  );
  const address = meta.get("og:image");
  if (!address) return report(false, `${name} gets the card`, "there is no og:image");
  const picture = await get(address, userAgent);
  const bytes = (await picture.arrayBuffer()).byteLength;
  report(
    picture.status === 200 &&
      picture.headers.get("content-type") === meta.get("og:image:type") &&
      bytes < 600_000,
    `${name} gets the card without a redirect`,
    `${address} answered ${answer(picture)}, ${picture.headers.get("content-type")}, ${bytes} bytes`,
  );
}

async function checkIndexing(): Promise<void> {
  const robots = await (await get(`${site.url}/robots.txt`)).text();
  const sitemap = robots.match(/^Sitemap: (.+)$/m)?.[1];
  report(sitemap === `${site.url}/sitemap-index.xml`, "robots.txt names the sitemap", `${sitemap}`);

  const sitemaps = sitemapLocations(await (await get(`${site.url}/sitemap-index.xml`)).text());
  const pages = (
    await Promise.all(
      sitemaps.map(async (address) => sitemapLocations(await (await get(address)).text())),
    )
  ).flat();
  report(pages.length > 0, "the sitemap lists pages", "it lists none");
  for (const address of pages) {
    const page = await get(address);
    report(page.status === 200, `the sitemap's ${address} answers`, answer(page));
  }

  const missing = await get(`${site.url}/no-such-page`);
  const missingTags = readPageTags(await missing.text());
  report(
    missing.status === 404 && missingTags.robots.includes("noindex"),
    "a missing page answers 404 and noindex",
    `it answered ${missing.status}, robots "${missingTags.robots}"`,
  );

  const copy = await get("https://dot-agent-site.vercel.app/");
  report(
    copy.status !== 200 || (copy.headers.get("x-robots-tag") ?? "").includes("noindex"),
    "the vercel.app copy is not indexed",
    "it answers 200 without X-Robots-Tag: noindex",
  );
}

try {
  await checkRedirects();
  await checkOldCard();
  for (const [name, userAgent] of Object.entries(crawlers)) await checkCrawler(name, userAgent);
  await checkIndexing();
} catch (error) {
  report(false, "the site answers", String(error));
}
console.log(failures ? `\n${failures} checks failed.` : "\nEvery check passed.");
process.exit(failures ? 1 : 0);
