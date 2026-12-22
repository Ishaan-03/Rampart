import { describe, expect, it } from "vitest";
import { accuracyByTag, addResult, dueCards, emptyPractice, exportPractice, gradingPrompt, importPractice, NEW_PER_DAY, rate, Rating, textHash, toggleList, type Deck } from "../../src/lib/practice";

const now = new Date("2026-03-01T10:00:00Z");
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);
const deck = (n = 3): Deck => ({ page: "/cases/a/", title: "A", cards: Array.from({ length: n }, (_, i) => ({ id: `c${i}`, front: `Front ${i}`, back: `Back ${i}` })) });
const added = () => toggleList(emptyPractice(), "/cases/a/");

describe("practice scheduling", () => {
  it("schedules nothing until a page is on the practice list", () => {
    expect(dueCards(emptyPractice(), [deck()], now)).toEqual([]);
    expect(dueCards(added(), [deck()], now)).toHaveLength(3);
  });
  it("shows at most 15 new cards a day, then more the next day", () => {
    let p = added();
    const d = [deck(20)];
    expect(dueCards(p, d, now)).toHaveLength(NEW_PER_DAY);
    for (const c of dueCards(p, d, now)) p = rate(p, c, Rating.Easy, now);
    expect(dueCards(p, d, now)).toHaveLength(0);
    expect(dueCards(p, d, later(1)).filter((c) => c.fresh)).toHaveLength(5);
  });
  it("brings a card back later, sooner after Again than after Easy", () => {
    const [c] = dueCards(added(), [deck(1)], now);
    const due = (g: Rating.Again | Rating.Easy) => new Date(rate(added(), c!, g, now).cards[c!.key]!.card.due).getTime();
    expect(due(Rating.Again)).toBeLessThan(due(Rating.Easy));
    expect(due(Rating.Easy)).toBeGreaterThan(now.getTime());
  });
  it("resets a card whose meaning changed, but not one with new punctuation", () => {
    const [c] = dueCards(added(), [deck(1)], now);
    const p = rate(added(), c!, Rating.Easy, now);
    const edit = (front: string): Deck[] => [{ ...deck(1), cards: [{ id: "c0", front, back: "Back 0" }] }];
    expect(dueCards(p, edit("Front, 0!"), now)).toHaveLength(0);
    expect(dueCards(p, edit("Something else"), now)[0]?.fresh).toBe(true);
    expect(textHash({ id: "x", front: "a", back: "b" })).not.toBe(textHash({ id: "x", front: "b", back: "a" }));
  });
});

describe("export and import", () => {
  it("survives a round trip", () => {
    let p = added();
    p = rate(p, dueCards(p, [deck()], now)[0]!, Rating.Good, now);
    p = addResult(p, { page: "/cases/a/", tags: ["iam"], right: 3, total: 5, date: "2026-03-01" });
    const back = importPractice(exportPractice(p));
    expect(dueCards(back, [deck()], later(30))).toEqual(dueCards(p, [deck()], later(30)));
    expect(accuracyByTag(back)).toEqual([{ tag: "iam", percent: 60, pages: ["/cases/a/"] }]);
  });
  it.each(["not json", "{}", '{"app":"rampart","version":9}', '{"app":"rampart","version":1,"list":[1],"cards":{},"results":[],"day":{}}'])("rejects %s", (text) =>
    expect(() => importPractice(text)).toThrow());
});

it("keeps the grading prompt under the hand-off limit", () => {
  const p = gradingPrompt({ title: "T", prompt: "Q", rubric: ["a", "b", "c", "d"], reference: "R", answer: "x".repeat(20_000) });
  expect(p.length).toBeLessThanOrEqual(14_000);
  expect(p).toMatch(/score from 0 to 10/);
});
