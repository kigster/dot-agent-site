import type { APIRoute } from "astro";
import { pageAt } from "../data/pages";
import { site } from "../data/site";
import { darkTheme } from "../data/tokens";

const icon = (name: string, size: number, purpose: "any" | "maskable") => ({
  src: `/${name}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
  purpose,
});

const manifest = {
  name: site.name,
  short_name: site.executable,
  description: pageAt("/").description,
  lang: "en",
  start_url: "/",
  display: "browser",
  background_color: darkTheme.bg,
  theme_color: darkTheme.nav,
  icons: [
    icon("icon-192", 192, "any"),
    icon("icon-512", 512, "any"),
    icon("icon-maskable-512", 512, "maskable"),
  ],
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify(manifest, null, 2), {
    headers: { "Content-Type": "application/manifest+json" },
  });
