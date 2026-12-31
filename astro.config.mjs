// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import robotsTxt from "astro-robots-txt";
import icon from "astro-icon";
import { site } from "./src/data/site";
import { lastModified, pageSources } from "./src/lib/lastModified";

// Static site, served by Vercel from the `main` branch.
// `site` makes canonical, og:url, the sitemap and robots.txt absolute.
export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  // Fetch a page when a visitor points at its link, so the fade starts at once.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  devToolbar: { enabled: false },
  build: {
    format: "directory",
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      filter: (page) => !new URL(page).pathname.startsWith("/drafts/"),
      // A page is as old as the newest commit to it and to what it imports.
      serialize: (page) => ({
        ...page,
        lastmod: lastModified(pageSources(new URL(page.url).pathname)),
      }),
    }),
    robotsTxt(),
    icon({
      include: {
        lucide: [
          "copy",
          "check",
          "lock",
          "skip-forward",
          "triangle-alert",
          "rotate-ccw",
          "sun",
          "moon",
          "chevron-down",
          "chevron-left",
          "chevron-right",
          "menu",
        ],
        "simple-icons": ["github", "rubygems"],
      },
    }),
  ],
});
