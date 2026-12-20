import { OGImageRoute } from "astro-og-canvas";
import { darkTheme } from "../../data/tokens";
import { site } from "../../data/site";

/** Hex `#RRGGBB` to the `[r, g, b]` triple astro-og-canvas expects. */
function rgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

/** Fonts come from the bundled @fontsource packages, never a CDN. */
const fontFile = (path: string) => `./node_modules/@fontsource/${path}`;

const pages = {
  index: {
    title: "One private profile sets up every coding agent on every machine.",
    description: `${site.name}  ·  gem install ${site.gemName}`,
  },
};

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page: (typeof pages)["index"]) => ({
    title: page.title,
    description: page.description,
    bgGradient: [rgb(darkTheme.bg), rgb(darkTheme.bgRaised)],
    border: { color: rgb(darkTheme.accent), width: 16, side: "inline-start" },
    padding: 80,
    font: {
      title: {
        families: ["Barlow Condensed"],
        weight: "SemiBold",
        size: 104,
        lineHeight: 1,
        color: rgb(darkTheme.text),
      },
      description: {
        families: ["IBM Plex Mono"],
        weight: "Normal",
        size: 36,
        color: rgb(darkTheme.accent),
      },
    },
    fonts: [
      fontFile("barlow-condensed/files/barlow-condensed-latin-600-normal.woff"),
      fontFile("ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff"),
    ],
  }),
});
