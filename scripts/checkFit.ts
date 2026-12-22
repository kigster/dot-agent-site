/**
 * Measures every page in WebKit and Firefox at the two laptop sizes. They
 * break lines in other places than Chrome, where the Cypress tests run, and
 * one more line can make a page scroll.
 */
import { firefox, webkit } from "playwright-core";
import { pages } from "../src/data/pages";

const address = process.env.SITE_URL ?? "http://localhost:4322";
/** Room every page keeps, so that slightly different fonts do not make it scroll. */
const slack = 4;
const laptops = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
];
const problems: string[] = [];

for (const engine of [webkit, firefox]) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  for (const { width, height } of laptops) {
    for (const { path } of pages) {
      await page.setViewportSize({ width, height: height - slack });
      await page.goto(address + path);
      await page.evaluate(() => document.fonts.ready);
      const size = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }));
      if (size.width > width || size.height > height - slack)
        problems.push(
          `${engine.name()} ${width}×${height} ${path} needs ${size.width}×${size.height + slack}`,
        );
    }
  }
  await browser.close();
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All ${pages.length} pages fit in WebKit and Firefox, with ${slack}px to spare.`);
