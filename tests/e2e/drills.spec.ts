import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CASE = "/drills/cases/fictional-breach/";
const PLAYBOOK = "/drills/playbooks/fictional-role-review/";
const WEEK = "/drills/digests/2024-w09/";
const visit = async (page: Page, url: string) => expect((await page.goto(url))?.status(), url).toBe(200);
const drill = (page: Page, id: string) => page.locator(`[data-drill="${id}"]`);

for (const theme of ["dark", "light", "night"])
  test(`drill pages are accessible in ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    for (const url of ["/drills/", CASE, PLAYBOOK, WEEK]) {
      await visit(page, url);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${url} ${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
  });

test("quiz works by keyboard, explains answers and records the score", async ({ page }) => {
  await visit(page, CASE);
  const quiz = drill(page, "quiz");
  for (let i = 0; i < 5; i++) {
    const radio = quiz.getByRole("radio", { name: i === 0 ? "Wrong answer" : "Right answer" });
    await radio.focus();
    await page.keyboard.press("Space");
    await expect(quiz.locator("[aria-live]")).toContainText(i === 0 ? "Not quite" : "Right.");
    await quiz.getByRole("button").focus();
    await page.keyboard.press("Enter");
  }
  await expect(quiz.getByRole("status")).toContainText("4 of 5");
  await page.goto("/drills/");
  await expect(page.getByText("Identity: 80%")).toBeVisible();
});

test("cards are scheduled only after Add to practice, survive a reload and a round trip", async ({ page }, info) => {
  await visit(page, CASE);
  await expect(drill(page, "flashcards").getByRole("button")).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByText("Practice list:")).toHaveCount(0);

  await page.goto(CASE);
  await page.getByRole("button", { name: "Add to practice" }).click();
  await drill(page, "flashcards").getByRole("button", { name: "Start 5 cards" }).click();
  await drill(page, "flashcards").getByRole("button", { name: "Show the answer" }).click();
  await drill(page, "flashcards").getByRole("button", { name: "Easy" }).click();
  await page.reload();
  await expect(drill(page, "flashcards").getByRole("button", { name: "Start 4 cards" })).toBeVisible();

  await page.goto("/drills/");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export" }).click()]);
  const file = info.outputPath("export.json");
  await download.saveAs(file);
  const before = JSON.parse(readFileSync(file, "utf8"));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText("Empty.")).toBeVisible();
  await page.getByLabel("Import file").setInputFiles(file);
  await expect(page.getByText("Your practice data is restored.")).toBeVisible();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("rampart:practice") ?? "{}"));
  expect({ app: "rampart", ...after }).toEqual(before);
  await page.goto("/");
  await expect(page.getByText("Practice list: 1 page")).toBeVisible();
});

test("scenario drill gives feedback on a wrong move and debriefs", async ({ page }) => {
  await visit(page, PLAYBOOK);
  const s = drill(page, "scenario");
  await s.getByRole("button", { name: "Delete the role now" }).click();
  await expect(s.locator("[aria-live]")).toContainText("You do not know what uses it.");
  await s.getByRole("button", { name: "Is the access used?" }).click();
  await s.getByRole("button", { name: /^No: trim role/ }).click();
  await s.getByRole("button", { name: "Done" }).click();
  await expect(s.getByRole("status")).toContainText("Wrong turns: 1");
  await expect(s.getByRole("heading", { name: "Shortest path to done" })).toBeVisible();
});

test("rewind drill walks through every situation", async ({ page }) => {
  await visit(page, CASE);
  const r = drill(page, "rewind");
  await r.getByRole("button", { name: "Ignore it" }).click();
  await expect(r.locator("[aria-live]")).toContainText("Not quite");
  await r.getByRole("button", { name: "Next situation" }).click();
  await r.getByRole("button", { name: "Check who owns the role" }).click();
  await expect(r.locator("[aria-live]")).toContainText("Right.");
  await r.getByRole("button", { name: "Finish" }).click();
  await expect(r.getByRole("status")).toBeVisible();
});

test("explain it back offers a rubric and builds the Claude prompt", async ({ page }) => {
  await visit(page, CASE);
  const e = drill(page, "explain");
  await expect(e.getByRole("button", { name: "Grade with Claude" })).toBeDisabled();
  await e.getByLabel("Your answer").fill("The role was too broad.");
  const link = await e.getByRole("link", { name: /desktop app/ }).getAttribute("href");
  expect(decodeURIComponent(link ?? "")).toContain("The role was too broad.");
  await e.getByRole("button", { name: "Grade it myself" }).click();
  await e.getByLabel("Names the role").check();
  await expect(e.getByText("1 of 4")).toBeVisible();
});

test("the weekly quiz is one click from the digest and sends you back to the story", async ({ page }) => {
  await visit(page, "/wire/");
  await page.getByRole("link", { name: "2024-w09" }).click();
  await page.getByRole("link", { name: "optional five-question quiz" }).click();
  await page.getByRole("radio", { name: "Right answer" }).check();
  await expect(page.getByRole("link", { name: "Re-read: Fictional vendor fixes a login flaw" })).toHaveAttribute("href", "/wire/fictional-login-flaw/");
});
