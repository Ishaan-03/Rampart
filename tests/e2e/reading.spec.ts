import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CASE = "/cases/fictional-breach/";
const PLAYBOOK = "/playbooks/fictional-role-review/";
const PAGES = ["/", "/cases/", "/playbooks/", CASE, PLAYBOOK];
/** A missing page also passes many checks, so every visit must be a real one. */
const visit = async (page: Page, url: string) => expect((await page.goto(url))?.status(), url).toBe(200);
const setTheme = (theme: string) => `try { localStorage.setItem("theme", "${theme}") } catch {}`;

for (const theme of ["dark", "light", "night"])
  for (const url of PAGES)
    test(`${url} is accessible in ${theme} and fits the screen`, async ({ page }) => {
      await page.addInitScript(setTheme(theme));
      await visit(page, url);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 140)}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

test("the title is on screen without scrolling", async ({ page }) => {
  for (const url of [CASE, PLAYBOOK]) {
    await visit(page, url);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  }
});

test("the saved theme is set before first paint", async ({ page }) => {
  await page.addInitScript(setTheme("night"));
  await page.addInitScript(() => {
    new MutationObserver((_, o) => {
      if (!document.body) return;
      (window as any).themeAtBody = document.documentElement.dataset.theme;
      (window as any).seen = true;
      requestAnimationFrame(() => { (window as any).themeAtPaint = document.documentElement.dataset.theme; });
      o.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await visit(page, CASE);
  await expect.poll(() => page.evaluate(() => (window as any).themeAtPaint)).toBe("night");
});

test("the toggle changes the page and its diagrams, and survives a reload", async ({ page }) => {
  await visit(page, CASE);
  await page.getByLabel("Theme").selectOption("night");
  await expect(page.locator('.diagram [data-for="night"]').first()).toBeVisible();
  await expect(page.locator('.diagram [data-for="light"]').first()).toBeHidden();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
});

test("no drill appears inside a reading page", async ({ page }) => {
  for (const url of [CASE, PLAYBOOK]) {
    await visit(page, url);
    await expect(page.locator("[data-drill]")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Practise this page/ })).toHaveCount(1);
  }
});

test("citations lead to the source list", async ({ page }) => {
  await visit(page, CASE);
  await page.locator("article").getByRole("link", { name: "Source 2" }).first().click();
  await expect(page.locator("#source-s2")).toBeInViewport();
});

test("print uses the light theme without navigation", async ({ page }) => {
  await page.addInitScript(setTheme("dark"));
  await visit(page, CASE);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator('.diagram [data-for="light"]').first()).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
});
