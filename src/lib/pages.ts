import { cases as allCases, playbooks as allPlaybooks, wire } from "#content";

const live = <T extends { status: string }>(items: T[]) => items.filter((i) => i.status === "published");
const newestFirst = (a: { lastVerified: string }, b: { lastVerified: string }) => b.lastVerified.localeCompare(a.lastVerified);
export const cases = live(allCases).sort(newestFirst);
export const playbooks = live(allPlaybooks).sort((a, b) => a.code.localeCompare(b.code, "en", { numeric: true }));
export const stories = [...wire].sort((a, b) => b.published.localeCompare(a.published) || b.relevance - a.relevance);

/** Static export refuses a dynamic route with no pages, so an empty section gets one placeholder. */
export const EMPTY = "none-yet";
export const params = (items: { slug: string }[]) => (items.length ? items.map(({ slug }) => ({ slug })) : [{ slug: EMPTY }]);

export const caseLink = (c: { slug: string; title: string }) => ({ href: `/cases/${c.slug}/`, title: c.title });
export const playbookLink = (p: { slug: string; code: string; title: string }) => ({ href: `/playbooks/${p.slug}/`, title: `${p.code}: ${p.title}` });
