import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";

export const NEW_PER_DAY = 15;
export const REVIEWS_PER_DAY = 100;
export const VERSION = 1;
export { Rating };

export interface CardText { id: string; front: string; back: string }
export interface Deck { page: string; title: string; cards: CardText[] }
export interface CardState { page: string; hash: string; card: Card }
export interface QuizResult { page: string; tags: string[]; right: number; total: number; date: string }
export interface Practice {
  version: number;
  list: string[];
  cards: Record<string, CardState>;
  results: QuizResult[];
  day: { date: string; fresh: number; reviews: number };
}

export const emptyPractice = (): Practice => ({ version: VERSION, list: [], cards: {}, results: [], day: { date: "", fresh: 0, reviews: 0 } });

/** FNV-1a. Only needs to notice that a card was rewritten. Case, spacing and punctuation do not count as a change. */
export function textHash(c: CardText): string {
  const clean = (side: string) => side.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const text = `${clean(c.front)}|${clean(c.back)}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}
export const cardKey = (page: string, c: CardText) => `${page}#${c.id}`;
export const today = (now: Date) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

const scheduler = fsrs({ request_retention: 0.9 });
const counts = (p: Practice, now: Date) => (p.day.date === today(now) ? p.day : { date: today(now), fresh: 0, reviews: 0 });

export interface Due { key: string; page: string; text: CardText; fresh: boolean }
/** Only pages on the practice list are ever due. Reviews come before new cards. */
export function dueCards(p: Practice, decks: Deck[], now: Date): Due[] {
  const used = counts(p, now);
  const reviews: (Due & { at: number })[] = [];
  const fresh: Due[] = [];
  for (const deck of decks.filter((d) => p.list.includes(d.page)))
    for (const text of deck.cards) {
      const key = cardKey(deck.page, text);
      const state = p.cards[key];
      if (!state || state.hash !== textHash(text)) fresh.push({ key, page: deck.page, text, fresh: true });
      else if (new Date(state.card.due) <= now) reviews.push({ key, page: deck.page, text, fresh: false, at: new Date(state.card.due).getTime() });
    }
  reviews.sort((a, b) => a.at - b.at);
  return [
    ...reviews.slice(0, Math.max(0, REVIEWS_PER_DAY - used.reviews)).map(({ key, page, text, fresh }) => ({ key, page, text, fresh })),
    ...fresh.slice(0, Math.max(0, NEW_PER_DAY - used.fresh)),
  ];
}

export function rate(p: Practice, due: Due, grade: Grade, now: Date): Practice {
  const old = due.fresh ? undefined : p.cards[due.key];
  const { card } = scheduler.next(old?.card ?? createEmptyCard(now), now, grade);
  const day = { ...counts(p, now) };
  if (due.fresh) day.fresh++;
  else day.reviews++;
  return { ...p, day, cards: { ...p.cards, [due.key]: { page: due.page, hash: textHash(due.text), card } } };
}

export const toggleList = (p: Practice, page: string): Practice => ({ ...p, list: p.list.includes(page) ? p.list.filter((x) => x !== page) : [...p.list, page] });
export const addResult = (p: Practice, r: QuizResult): Practice => ({ ...p, results: [...p.results.filter((x) => x.page !== r.page), r] });

export function accuracyByTag(p: Practice): { tag: string; percent: number; pages: string[] }[] {
  const tags = new Map<string, { right: number; total: number; pages: string[] }>();
  for (const r of p.results)
    for (const tag of r.tags) {
      const t = tags.get(tag) ?? { right: 0, total: 0, pages: [] };
      t.right += r.right;
      t.total += r.total;
      if (r.right < r.total) t.pages.push(r.page);
      tags.set(tag, t);
    }
  return [...tags].map(([tag, t]) => ({ tag, percent: Math.round((100 * t.right) / t.total), pages: t.pages })).sort((a, b) => a.percent - b.percent);
}

export const exportPractice = (p: Practice) => JSON.stringify({ app: "rampart", ...p }, null, 2);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** An imported file is untrusted input: check the shape before it replaces anything. */
export function importPractice(text: string): Practice {
  let d: unknown;
  try { d = JSON.parse(text); } catch { throw new Error("This file is not valid JSON."); }
  if (!isObject(d) || d.app !== "rampart") throw new Error("This is not a Rampart export.");
  if (d.version !== VERSION) throw new Error("This export comes from another version of Rampart.");
  const ok =
    Array.isArray(d.list) && d.list.every((x) => typeof x === "string") &&
    isObject(d.cards) && Object.values(d.cards).every((c) => isObject(c) && typeof c.page === "string" && typeof c.hash === "string" && isObject(c.card) && !Number.isNaN(Date.parse(String(c.card.due)))) &&
    Array.isArray(d.results) && d.results.every((r) => isObject(r) && typeof r.page === "string" && Array.isArray(r.tags) && Number.isFinite(r.right) && Number(r.total) > 0) &&
    isObject(d.day) && typeof d.day.date === "string" && Number.isFinite(d.day.fresh) && Number.isFinite(d.day.reviews);
  if (!ok) throw new Error("This export is damaged, so nothing was changed.");
  const { version, list, cards, results, day } = d as unknown as Practice;
  return { version, list, cards, results, day };
}

const LIMIT = 14_000;
export function gradingPrompt(o: { title: string; prompt: string; rubric: string[]; reference: string; answer: string }): string {
  const build = (answer: string) =>
    `Grade my answer to a study question about "${o.title}".\n\nQuestion: ${o.prompt}\n\nRubric:\n${o.rubric.map((r, i) => `${i + 1}. ${r}`).join("\n")}\n\nReference answer:\n${o.reference}\n\nMy answer:\n${answer}\n\nGive a score from 0 to 10, list the points I missed, then explain the idea again in simpler words with one analogy.`;
  const room = LIMIT - build("").length;
  return build(o.answer.length > room ? `${o.answer.slice(0, room - 20)} [answer cut]` : o.answer);
}
