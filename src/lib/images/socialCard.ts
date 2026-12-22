import { linkVertical } from "d3-shape";
import { machines } from "../../data/machines";
import { socialCard } from "../../data/seo";
import { headline, site } from "../../data/site";
import { darkTheme as theme } from "../../data/tokens";
import { element, headingWidth, layOut, toPng, type Element } from "./render";

/**
 * The social card: the headline set as a block, what dota does, the command
 * that installs it, and a wire from that command to each machine.
 *
 * Several apps crop the picture to a centred square, so the words and the
 * middle machine stay inside `blockWidth`, which is narrower than the height.
 */
const blockWidth = 590;
/** The layout is drawn for this height and centred in a taller picture. */
const drawnHeight = 630;

const pill = { top: 412, width: 500, height: 62 };
const machine = { top: 526, width: 200, height: 54, spacing: 430 };

const machineFills = [
  { background: theme.tone1, color: theme.onTone1 },
  { background: theme.tone2, color: theme.onTone2 },
  { background: theme.tone3, color: theme.onTone3 },
];

async function headlineLine(line: string, color: string): Promise<Element> {
  const measured = 100;
  const fontSize = (blockWidth / (await headingWidth(line, measured))) * measured;
  return element(
    "div",
    { style: { color, fontSize, lineHeight: 0.98, whiteSpace: "nowrap" } },
    line,
  );
}

export async function socialCardSvg(width: number, height: number): Promise<string> {
  const middle = width / 2;
  const shift = (height - drawnHeight) / 2;
  const centres = machines.map(
    (_, i) => middle + (i - (machines.length - 1) / 2) * machine.spacing,
  );
  const wire = linkVertical<unknown, [number, number]>();
  const last = headline.length - 1;

  const words = element(
    "div",
    {
      style: {
        position: "absolute",
        top: 34 + shift,
        width,
        height: pill.top - 34,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      },
    },
    ...(await Promise.all(
      headline.map((line, i) => headlineLine(line, i === last ? theme.headlineAccent : theme.text)),
    )),
    element(
      "div",
      { style: { marginTop: 14, fontSize: 28, color: theme.textMuted } },
      socialCard.tagline,
    ),
  );

  const wires = element(
    "svg",
    { width, height, viewBox: `0 0 ${width} ${height}`, style: { position: "absolute" } },
    ...centres.map((x, i) =>
      element("path", {
        d: wire({
          source: [middle, pill.top + pill.height + shift],
          target: [x, machine.top + shift],
        }),
        fill: "none",
        stroke: machineFills[i % machineFills.length].background,
        "stroke-width": 5,
      }),
    ),
  );

  const command = element(
    "div",
    {
      style: {
        position: "absolute",
        top: pill.top + shift,
        left: middle - pill.width / 2,
        width: pill.width,
        height: pill.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 12,
        background: theme.surface,
        color: theme.text,
        fontFamily: "IBM Plex Mono",
        fontWeight: 500,
        fontSize: 32,
      },
    },
    element("span", { style: { color: theme.accentText, marginRight: 18 } }, "$"),
    site.installCommand,
  );

  const boxes = machines.map(({ name }, i) =>
    element(
      "div",
      {
        style: {
          position: "absolute",
          top: machine.top + shift,
          left: centres[i] - machine.width / 2,
          width: machine.width,
          height: machine.height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          fontSize: 34,
          ...machineFills[i % machineFills.length],
        },
      },
      name,
    ),
  );

  const card = element(
    "div",
    {
      style: {
        position: "relative",
        display: "flex",
        width,
        height,
        background: theme.bg,
        fontFamily: "Barlow Condensed",
        fontWeight: 600,
      },
    },
    wires,
    words,
    command,
    ...boxes,
  );
  return layOut(card, width, height);
}

export const socialCardPng = async (width: number, height: number) =>
  toPng(await socialCardSvg(width, height));
