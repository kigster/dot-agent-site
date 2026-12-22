import { parse } from "node-html-parser";

/** What a crawler reads from a page. Shared by the built-page checks and the live check. */
export interface PageTags {
  title: string;
  canonical: string | undefined;
  robots: string;
  /** By `name` or `property`. */
  meta: ReadonlyMap<string, string>;
  /** Each JSON-LD block, parsed; malformed JSON throws. */
  structuredData: readonly unknown[];
}

export function readPageTags(html: string): PageTags {
  const document = parse(html);
  const meta = new Map(
    document
      .querySelectorAll("meta[content]")
      .map((tag) => [
        tag.getAttribute("property") ?? tag.getAttribute("name") ?? "",
        tag.getAttribute("content") ?? "",
      ]),
  );
  return {
    title: document.querySelector("title")?.text ?? "",
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    robots: meta.get("robots") ?? "",
    meta,
    structuredData: document
      .querySelectorAll('script[type="application/ld+json"]')
      .map((script) => JSON.parse(script.rawText)),
  };
}

/** The addresses a sitemap or sitemap index lists. */
export const sitemapLocations = (xml: string): string[] =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => location);
