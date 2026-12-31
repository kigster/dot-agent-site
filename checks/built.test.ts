/**
 * Checks the pages in dist/ the way search engines and link previews read
 * them. Run `just test-built`, which builds first.
 */
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";
import sharp from "sharp";
import { socialCard } from "../src/data/seo";
import { oldAnchors, pages as sitePages } from "../src/data/pages";
import { cycleBeside, cycleStart, cycleVerdicts } from "../src/data/reviewCycle";
import { site } from "../src/data/site";
import { readPageTags, sitemapLocations } from "../src/lib/pageTags";

const dist = join(import.meta.dir, "../dist");
const read = (path: string) => readFileSync(join(dist, path), "utf8");
/** The file in dist/ behind an address on the site. */
const fileOf = (address: string) => join(dist, new URL(address, site.url).pathname);

const pages = readdirSync(dist, { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith(".html"))
  .map((path) => ({ path, html: read(path), tags: readPageTags(read(path)) }));
const isDraft = ({ path }: { path: string }) => path.startsWith("drafts/");
const publicPages = pages.filter((page) => page.path !== "404.html" && !isDraft(page));
const home = pages.find(({ path }) => path === "index.html")!;

const addressOf = (path: string) =>
  path === "index.html" ? `${site.url}/` : `${site.url}/${path.replace(/(\/index)?\.html$/, "")}`;

test("there is every page of the list, and a 404 page", () => {
  expect(publicPages.map(({ path }) => addressOf(path)).toSorted()).toEqual(
    sitePages.map(({ path }) => `${site.url}${path}`).toSorted(),
  );
  expect(pages.map(({ path }) => path)).toContain("404.html");
});

describe("one address", () => {
  const texts = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter((path) =>
    /\.(html|xml|txt|webmanifest)$/.test(path),
  );
  test.each(texts)("%s never names www or a Vercel address", (path) => {
    expect(read(path)).not.toMatch(/www\.dota\.gent|\.vercel\.app|http:\/\/dota\.gent/);
  });
});

describe.each(publicPages)("$path", ({ path, html, tags }) => {
  const { meta } = tags;
  const document = parse(html);

  test("has a title and description of a length search engines show", () => {
    expect(tags.title.length).toBeWithin(30, 61);
    expect(meta.get("description")!.length).toBeWithin(110, 161);
  });

  test("may be indexed at its own address", () => {
    expect(tags.robots).toStartWith("index, follow");
    expect(tags.canonical).toBe(addressOf(path));
    expect(meta.get("og:url")).toBe(addressOf(path));
  });

  test("describes itself to link previews", () => {
    expect(meta.get("og:type")).toBe("website");
    expect(meta.get("og:site_name")).toBe(site.name);
    expect(meta.get("og:locale")).toBe("en_US");
    expect(meta.get("twitter:card")).toBe("summary_large_image");
    for (const name of ["og:title", "twitter:title"]) {
      expect(meta.get(name)).toBe(tags.title);
      expect(meta.get(name)).not.toBe(site.gemName);
    }
    for (const name of ["og:description", "twitter:description"]) {
      expect(meta.get(name)).toBe(meta.get("description")!);
    }
  });

  test("has a card of the size and type its tags say, with alternative text", async () => {
    const address = meta.get("og:image")!;
    expect(address).toStartWith(`${site.url}/`);
    expect(meta.get("twitter:image")).toBe(address);
    const picture = readFileSync(fileOf(address));
    const { width, height, format } = await sharp(picture).metadata();
    expect(meta.get("og:image:width")).toBe(String(width));
    expect(meta.get("og:image:height")).toBe(String(height));
    expect(meta.get("og:image:type")).toBe(`image/${format}`);
    expect({ width, height }).toEqual({ width: socialCard.width, height: socialCard.height });
    // WhatsApp documents 600 kB; older reports say it drops pictures above 300 kB.
    expect(picture.byteLength).toBeLessThan(300_000);
    for (const name of ["og:image:alt", "twitter:image:alt"]) {
      expect(meta.get(name)!.length).toBeWithin(20, 421);
    }
  });

  test("has one h1 and no gap between heading levels", () => {
    const levels = document
      .querySelectorAll("h1, h2, h3, h4, h5, h6")
      .map(({ tagName }) => Number(tagName[1]));
    expect(levels[0]).toBe(1);
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.slice(1).forEach((level, i) => expect(level).toBeLessThanOrEqual(levels[i] + 1));
  });

  test("leads to every other page, never to a place on a long one", () => {
    const own = document
      .querySelectorAll("a[href]")
      .map((link) => link.getAttribute("href")!)
      .filter((href) => href.startsWith("/") || href.startsWith("#"));
    expect(own.filter((href) => href.includes("#"))).toEqual(["#main"]);
    const addresses = publicPages.map((page) => addressOf(page.path));
    for (const href of own.filter((link) => link !== "#main"))
      expect(addresses).toContain(new URL(href, site.url).href);
    const header = document.querySelectorAll("header a").map((link) => link.getAttribute("href"));
    for (const page of sitePages) expect(header).toContain(page.path);
  });

  test("marks itself in the navigation, once for each size of screen", () => {
    const marked = document
      .querySelectorAll('header a[aria-current="page"]')
      .map((link) => `${site.url}${link.getAttribute("href")}`);
    expect(new Set(marked)).toEqual(new Set([addressOf(path)]));
  });

  test("says where it sits", () => {
    if (path === "index.html") return;
    const [breadcrumb] = tags.structuredData as [
      { "@type": string; itemListElement: Array<{ item: string }> },
    ];
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");
    expect(breadcrumb.itemListElement[0].item).toBe(`${site.url}/`);
    expect(breadcrumb.itemListElement.at(-1)!.item).toBe(addressOf(path));
  });

  test("links only to anchors that exist", () => {
    for (const link of document.querySelectorAll('a[href^="#"]')) {
      expect(document.getElementById(link.getAttribute("href")!.slice(1))).not.toBeNull();
    }
  });
});

describe.each(pages)("$path", ({ html, tags }) => {
  const document = parse(html);

  test("has a language, landmarks and a text for each picture and link", () => {
    expect(document.querySelector("html")!.getAttribute("lang")).toBe("en");
    for (const landmark of ["header", "nav", "main", "footer"]) {
      expect(
        document.querySelectorAll(`body > ${landmark}, body > header ${landmark}`),
      ).not.toBeEmpty();
    }
    expect(document.querySelector("main h1")).not.toBeNull();
    for (const image of document.querySelectorAll("img")) {
      expect(image.hasAttribute("alt")).toBeTrue();
    }
    for (const link of document.querySelectorAll("a")) {
      expect(link.text.trim()).not.toBeEmpty();
      expect(link.text.trim()).not.toMatch(/^(click here|here|read more|more|link)$/i);
    }
  });

  test("links to files that exist", () => {
    for (const link of document.querySelectorAll('head link[href^="/"]')) {
      expect(existsSync(fileOf(link.getAttribute("href")!))).toBeTrue();
    }
  });

  test("has a browser colour for each theme", () => {
    const media = document
      .querySelectorAll('meta[name="theme-color"]')
      .map((tag) => tag.getAttribute("media"));
    expect(media).toEqual(["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"]);
  });

  test("has a title and description no other page has", () => {
    expect(pages.filter((page) => page.tags.title === tags.title)).toHaveLength(1);
    const description = tags.meta.get("description");
    expect(pages.filter((page) => page.tags.meta.get("description") === description)).toHaveLength(
      1,
    );
  });
});

test("the 404 page stays out of search engines and link previews", () => {
  const { tags } = pages.find(({ path }) => path === "404.html")!;
  expect(tags.robots).toStartWith("noindex");
  expect(tags.canonical).toBeUndefined();
  expect(tags.meta.has("og:image")).toBeFalse();
});

describe("structured data", () => {
  const [graph] = home.tags.structuredData as [
    { "@context": string; "@graph": Array<Record<string, unknown>> },
  ];
  const nodes = graph["@graph"];
  const visible = publicPages.map(({ html }) => parse(html).querySelector("body")!.text).join(" ");

  test("names the site, the software and its author", () => {
    expect(home.tags.structuredData).toHaveLength(1);
    expect(graph["@context"]).toBe("https://schema.org");
    expect(nodes.map((node) => node["@type"])).toEqual([
      "WebSite",
      "SoftwareApplication",
      "Person",
    ]);
  });

  test("refers only to nodes it defines", () => {
    const ids = nodes.map((node) => node["@id"]);
    const references = [...JSON.stringify(nodes).matchAll(/\{"@id":"([^"]+)"\}/g)].map(
      ([, id]) => id,
    );
    expect(references).not.toBeEmpty();
    references.forEach((id) => expect(ids).toContain(id));
  });

  test("says nothing the pages do not", () => {
    const software = nodes[1];
    for (const fact of [
      software.name,
      software.alternateName,
      software.softwareRequirements,
      nodes[2].name,
    ]) {
      expect(visible).toContain(fact as string);
    }
    for (const system of (software.operatingSystem as string).split(", ")) {
      expect(visible).toContain(system);
    }
    expect(visible).toContain("MIT License");
    for (const unstated of ["offers", "aggregateRating", "review", "softwareVersion"]) {
      expect(software).not.toHaveProperty(unstated);
    }
  });
});

test("the home page sends links to its old sections on", () => {
  for (const [id, path] of Object.entries(oldAnchors)) {
    expect(home.html).toContain(JSON.stringify(id));
    expect(existsSync(join(dist, path, "index.html"))).toBeTrue();
  }
});

test("the drafts stay out of search engines and link previews", () => {
  const drafts = pages.filter(isDraft);
  expect(drafts).toHaveLength(2);
  for (const { tags } of drafts) {
    expect(tags.robots).toStartWith("noindex");
    expect(tags.meta.get("og:image")).toBeUndefined();
  }
});

describe("the sitemap and robots.txt", () => {
  const sitemaps = sitemapLocations(read("sitemap-index.xml"));

  test("list every public page and nothing else", () => {
    const listed = sitemaps.flatMap((address) =>
      sitemapLocations(readFileSync(fileOf(address), "utf8")),
    );
    expect(listed.toSorted()).toEqual(publicPages.map(({ path }) => addressOf(path)).toSorted());
  });

  test("date a page only in the past", () => {
    const dates = [...read("sitemap-0.xml").matchAll(/<lastmod>([^<]+)</g)].map(([, date]) => date);
    dates.forEach((date) => expect(Date.parse(date)).toBeLessThanOrEqual(Date.now()));
  });

  test("allow every crawler and name the sitemap", () => {
    expect(read("robots.txt")).toMatch(/^User-agent: \*\nAllow: \/\n/);
    expect(read("robots.txt")).toContain(`Sitemap: ${site.url}/sitemap-index.xml`);
    expect(read("robots.txt")).not.toContain("Disallow: /");
  });
});

describe("icons", () => {
  const manifest = JSON.parse(read("site.webmanifest"));

  test.each(manifest.icons as Array<{ src: string; sizes: string }>)(
    "$src has the size the manifest says",
    async ({ src, sizes }) => {
      const { width, height } = await sharp(fileOf(src)).metadata();
      expect(`${width}x${height}`).toBe(sizes);
    },
  );

  test("the manifest has 192, 512 and maskable icons", () => {
    const kinds = manifest.icons.map(
      (icon: { sizes: string; purpose: string }) => `${icon.sizes} ${icon.purpose}`,
    );
    expect(kinds).toEqual(["192x192 any", "512x512 any", "512x512 maskable"]);
  });

  test("the Apple icon is 180 pixels wide and opaque", async () => {
    const icon = sharp(join(dist, "apple-touch-icon.png"));
    expect((await icon.metadata()).width).toBe(180);
    expect((await icon.stats()).isOpaque).toBeTrue();
  });

  test("favicon.ico holds 16, 32 and 48 pixel pictures", () => {
    const ico = readFileSync(join(dist, "favicon.ico"));
    const count = ico.readUInt16LE(4);
    expect(Array.from({ length: count }, (_, i) => ico[6 + i * 16])).toEqual([16, 32, 48]);
  });
});

test("llms.txt starts with the name and summary the format asks for", () => {
  const [title, , summary] = read("llms.txt").split("\n");
  expect(title).toBe(`# ${site.gemName}`);
  expect(summary).toStartWith("> ");
});

test("the review cycle draws each lane's steps in order, and every label beside the verdict", () => {
  const cycle = parse(read("review-cycle/index.html"));
  const lanes = cycle
    .querySelectorAll(".cycle__lane ol")
    .map((list) => list.querySelectorAll("li").map((step) => step.text.trim().split(/\s+or\s+/)));
  expect(lanes).toEqual(
    [cycleStart, ...cycleVerdicts].map(({ steps }) =>
      steps.map((step) => (step.action === undefined ? [...step.labels] : [step.action])),
    ),
  );
  expect(cycle.querySelectorAll(".cycle__beside dt").map((term) => term.text.trim())).toEqual(
    cycleBeside.map(({ label }) => label),
  );
});
