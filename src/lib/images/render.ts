import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";

/** The subset of a React element that satori lays out, without React. */
export interface Element {
  type: string;
  props: Record<string, unknown>;
}

export function element(
  type: string,
  props: Record<string, unknown>,
  ...children: Array<Element | string>
): Element {
  return { type, props: { ...props, children } };
}

/** Fonts come from the bundled @fontsource packages, never a CDN. */
const font = (path: string) => readFile(`./node_modules/@fontsource/${path}`);

const fonts = Promise.all([
  font("barlow-condensed/files/barlow-condensed-latin-600-normal.woff"),
  font("ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff"),
]).then(([heading, code]) => [
  { name: "Barlow Condensed", data: heading, weight: 600 as const },
  { name: "IBM Plex Mono", data: code, weight: 500 as const },
]);

/** Text becomes outlines, so the picture looks the same on every build machine. */
export async function layOut(root: Element, width: number, height: number): Promise<string> {
  return satori(root as unknown as Parameters<typeof satori>[0], {
    width,
    height,
    fonts: await fonts,
  });
}

/** The width in pixels of one line of heading text at the given size. */
export async function headingWidth(text: string, fontSize: number): Promise<number> {
  const line = element("div", { style: { fontFamily: "Barlow Condensed", fontSize } }, text);
  const svg = await layOut(line, fontSize * text.length, fontSize * 2);
  const { info } = await sharp(Buffer.from(svg)).trim().toBuffer({ resolveWithObject: true });
  return info.width;
}

/** A PNG with a colour table: these pictures are flat, so it is small and loses nothing visible. */
export function toPng(svg: string, size?: number): Promise<Buffer> {
  return sharp(Buffer.from(svg), size ? { density: 300 } : {})
    .resize(size)
    .png({ palette: true, colours: 128, compressionLevel: 9 })
    .toBuffer();
}

export const pngResponse = (png: Buffer) =>
  new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
