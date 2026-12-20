// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import robotsTxt from "astro-robots-txt";
import icon from "astro-icon";

// Static site, served by Vercel from the `main` branch.
// `site` makes canonical, og:url, the sitemap and robots.txt absolute.
export default defineConfig({
  site: "https://dota.gent",
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  build: {
    format: "directory",
    inlineStylesheets: "auto",
  },
  integrations: [
    sitemap({ filter: (page) => !page.includes("/og/") }),
    robotsTxt(),
    icon({
      include: {
        lucide: ["copy", "check", "triangle-alert", "rotate-ccw", "sun", "moon"],
        "simple-icons": ["github", "rubygems"],
      },
    }),
  ],
});
