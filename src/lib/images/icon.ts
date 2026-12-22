import pngToIco from "png-to-ico";
import { darkTheme } from "../../data/tokens";
import { toPng } from "./render";

/** The square of the wordmark on the page's dark ground, at three shapes. */
const icon = (cornerRadius: number, square: number) => {
  const inset = (32 - square) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="${cornerRadius}" fill="${darkTheme.bg}"/><rect x="${inset}" y="${inset}" width="${square}" height="${square}" fill="${darkTheme.accent}"/></svg>`;
};

/** Browser tabs. */
export const tabIcon = icon(4, 12);

/** iOS and Android round the corners themselves, and dislike transparent ones. */
const fullBleedIcon = icon(0, 12);

export const pngIcons = {
  "apple-touch-icon": { size: 180, svg: fullBleedIcon },
  "icon-192": { size: 192, svg: tabIcon },
  "icon-512": { size: 512, svg: tabIcon },
  /** A mask may cut everything outside a circle of 80% of the width; the square is well inside. */
  "icon-maskable-512": { size: 512, svg: fullBleedIcon },
} as const;

export type PngIconName = keyof typeof pngIcons;

export const pngIcon = (name: PngIconName) => toPng(pngIcons[name].svg, pngIcons[name].size);

export async function icoIcon(): Promise<Buffer> {
  return pngToIco(await Promise.all([16, 32, 48].map((size) => toPng(tabIcon, size))));
}
