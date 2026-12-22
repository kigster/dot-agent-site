import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import vercel from "../vercel.json";
import { pageAt } from "../src/data/pages";
import { gitHubCard, socialCardPath } from "../src/data/seo";
import { socialCardPng } from "../src/lib/images/socialCard";
import { lastModified } from "../src/lib/lastModified";

describe("the text of compact link previews", () => {
  test("starts with the point", () => {
    expect(pageAt("/").title).toContain("coding agents");
    expect(pageAt("/").description.slice(0, 25)).toBe("Set up Claude Code, Codex");
  });
});

describe("lastModified", () => {
  const git = (log: string, shallow: boolean) => (command: string) =>
    command === "log" ? log : String(shallow);

  test("is the date of the last commit that changed the files", () => {
    expect(lastModified(["src"], git("2026-12-01T10:00:00Z\nabc", false))).toBe(
      "2026-12-01T10:00:00Z",
    );
    expect(lastModified(["src"], git("2026-12-01T10:00:00Z\nabc", true))).toBe(
      "2026-12-01T10:00:00Z",
    );
  });

  test("is unknown at the edge of a shallow clone", () => {
    expect(lastModified(["src"], git("2026-12-01T10:00:00Z\n", true))).toBeUndefined();
  });

  test("is unknown without history", () => {
    expect(lastModified(["src"], git("", false))).toBeUndefined();
    expect(
      lastModified(["src"], () => {
        throw new Error("not a repository");
      }),
    ).toBeUndefined();
  });
});

test("links shared before the card moved still find it", () => {
  expect(vercel.redirects).toContainEqual({
    source: "/og/index.png",
    destination: socialCardPath,
    permanent: true,
  });
});

describe("the Vercel copies of the site", () => {
  const rule = vercel.headers.find(({ headers }) =>
    headers.some(({ key }) => key === "X-Robots-Tag"),
  )!;
  const host = new RegExp(`^${rule.has![0].value}$`);

  test("are kept out of search engines", () => {
    expect(host.test("dot-agent-site.vercel.app")).toBeTrue();
    expect(rule.headers[0].value).toBe("noindex");
  });

  test("the real address is not", () => {
    expect(host.test("dota.gent")).toBeFalse();
    expect(host.test("www.dota.gent")).toBeFalse();
  });
});

describe("the picture for the gem's GitHub repository", () => {
  test("has the size GitHub asks for and matches the site's words", async () => {
    const file = readFileSync(gitHubCard.file);
    expect(file.byteLength).toBeLessThan(1_000_000);
    const pixels = async (png: Buffer) =>
      sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const saved = await pixels(file);
    expect(saved.info).toMatchObject({ width: 1280, height: 640 });
    const fresh = await pixels(await socialCardPng(gitHubCard.width, gitHubCard.height));
    const difference = saved.data.reduce(
      (sum, value, i) => sum + Math.abs(value - fresh.data[i]),
      0,
    );
    // Stale words change far more than another machine's rounding. If this fails: just github-card
    expect(difference / saved.data.length).toBeLessThan(0.5);
  });
});
