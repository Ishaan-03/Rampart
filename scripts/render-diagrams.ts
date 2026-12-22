/** Renders each Mermaid source to a light, dark and night SVG. Only stale files are redrawn (--all forces). */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { chromium } from "@playwright/test";
import { launchOptions } from "./lib/browser";
import { findDiagrams, finishSvg, mermaidConfig, sourceHash, staleThemes, styledSource, svgPath } from "./lib/diagrams";
import { readTokens, THEMES } from "./lib/tokens";

const all = process.argv.includes("--all");
const tokens = readTokens();
const jobs = findDiagrams().flatMap((d) => (all ? [...THEMES] : staleThemes(d)).map((theme) => ({ d, theme })));
if (!jobs.length) {
  console.log("Diagrams are up to date.");
  process.exit(0);
}

const bundle = path.join(path.dirname(createRequire(import.meta.url).resolve("mermaid/package.json")), "dist/mermaid.min.js");
const browser = await chromium.launch(launchOptions);
const failures: string[] = [];
try {
  const page = await browser.newPage();
  // Measure text in the same font the page uses, so labels fit their boxes.
  const font = (await readFile(new URL("../src/fonts/ibm-plex-sans-latin-400-normal.woff2", import.meta.url))).toString("base64");
  await page.setContent(
    `<!doctype html><style>@font-face{font-family:"IBM Plex Sans";src:url(data:font/woff2;base64,${font})}</style><body>x</body>`,
  );
  await page.evaluate(() => document.fonts.load('16px "IBM Plex Sans"'));
  await page.addScriptTag({ path: bundle });
  for (const { d, theme } of jobs) {
    const id = `d-${d.slug}-${d.name}-${theme}`;
    try {
      const svg = await page.evaluate(
        async ({ id, code, config }) => {
          const m = (globalThis as unknown as { mermaid: { initialize(c: unknown): void; render(i: string, c: string): Promise<{ svg: string }> } }).mermaid;
          m.initialize(config);
          return (await m.render(id, code)).svg;
        },
        { id, code: styledSource(d.code, tokens[theme]), config: mermaidConfig(tokens[theme]) },
      );
      const file = svgPath(d, theme);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, finishSvg(svg, id, sourceHash(d.code)));
    } catch (e) {
      failures.push(`${d.kind}/${d.slug}/${d.name} (${theme}): ${(e as Error).message.split("\n")[0]}`);
    }
  }
} finally {
  await browser.close();
}
console.log(`Rendered ${jobs.length - failures.length} of ${jobs.length} SVGs.`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
