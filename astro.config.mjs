// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import robotsTxt from "astro-robots-txt";
import icon from "astro-icon";
import { site } from "./src/data/site";
import { lastModified } from "./src/lib/lastModified";

/** Everything the home page is made of; a change elsewhere does not date it. */
const homePageSources = ["src/data", "src/components", "src/pages/index.astro"];
const homePageLastModified = lastModified(homePageSources);

// Static site, served by Vercel from the `main` branch.
// `site` makes canonical, og:url, the sitemap and robots.txt absolute.
export default defineConfig({
  site: site.url,
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  build: {
    format: "directory",
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      serialize: (page) =>
        page.url === `${site.url}/` && homePageLastModified
          ? { ...page, lastmod: homePageLastModified }
          : page,
    }),
    robotsTxt(),
    icon({
      include: {
        lucide: ["copy", "check", "triangle-alert", "rotate-ccw", "sun", "moon"],
        "simple-icons": ["github", "rubygems"],
      },
    }),
  ],
});
