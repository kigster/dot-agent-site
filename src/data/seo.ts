/**
 * What search engines and link previews show. The visible words of the page
 * live in the other modules; nothing here appears on it.
 */
import type { BreadcrumbList, Graph, WithContext } from "schema-dts";
import { pageAt, trail, type Page } from "./pages";
import { headline, site } from "./site";

/** The path of the social card, rendered by src/pages/og/card.png.ts. */
export const socialCardPath = "/og/card.png";

export const socialCard = {
  width: 1200,
  height: 630,
  type: "image/png",
  tagline: "One private profile sets up every agent on every machine.",
} as const;

export const socialCardAlt = `${headline.join(" ")} ${socialCard.tagline} ${site.installCommand}. One line runs from the command to each of three machines.`;

/** The same card for GitHub, in the size its documentation asks for. Not part of the site. */
export const gitHubCard = {
  file: "docs/social/github-social-preview.png",
  width: 1280,
  height: 640,
} as const;

const home = pageAt("/");

export const notFoundMeta = {
  title: `Page not found | ${site.name}`,
  description: `This page does not exist on ${site.name}.`,
} as const;

const authorId = `${site.url}/#author`;
const websiteId = `${site.url}/#website`;

/**
 * Structured data for the home page, limited to what the page says. No price,
 * rating or version: the page states none of them.
 */
export const homeStructuredData: Graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${site.url}/`,
      name: site.name,
      alternateName: [site.gemName, site.executable],
      description: home.description,
      inLanguage: "en",
      publisher: { "@id": authorId },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${site.url}/#software`,
      name: site.gemName,
      alternateName: site.executable,
      description: home.description,
      url: `${site.url}/`,
      image: `${site.url}${socialCardPath}`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Linux",
      softwareRequirements: "Ruby 4.0 or newer",
      license: "https://opensource.org/license/mit",
      downloadUrl: site.rubygemsUrl,
      softwareHelp: { "@type": "CreativeWork", url: site.readmeUrl },
      sameAs: [site.repositoryUrl, site.rubygemsUrl],
      author: { "@id": authorId },
      mainEntityOfPage: { "@id": websiteId },
    },
    {
      "@type": "Person",
      "@id": authorId,
      name: site.author,
      url: site.authorUrl,
      sameAs: [site.authorGitHubUrl],
    },
  ],
};

/** Where a page sits, for search results. */
export const breadcrumbs = (page: Page): WithContext<BreadcrumbList> => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail(page).map(({ path, label, heading }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: index === 0 ? label : heading,
    item: `${site.url}${path}`,
  })),
});
