import { cards, digests, graphs, quizzes } from "#content";
import { cases, playbooks, stories } from "./pages";

/** Everything a page's drills need, gathered at build time. */
const drillPages = [
  ...cases.map((c) => ({ kind: "cases" as const, page: c, rewind: c.rewind, interview: c.interview.map((question) => ({ question, answer: "" })) })),
  ...playbooks.map((p) => ({ kind: "playbooks" as const, page: p, rewind: [], interview: [p.interview] })),
].map(({ kind, page, rewind, interview }) => {
  const own = (d: { file: string; slug: string }) => d.slug === page.slug && d.file.startsWith(`${kind}/`);
  return {
    kind, slug: page.slug, href: `/${kind}/${page.slug}/`, title: page.title, tags: [...page.role, ...page.theme],
    questions: quizzes.find(own)?.questions ?? [],
    cards: cards.find(own)?.cards ?? [],
    graph: kind === "playbooks" ? graphs.find(own) : undefined,
    explainBack: page.explainBack, rewind, interview,
  };
});
export const allDrills = drillPages;
export type DrillPage = (typeof drillPages)[number];

export const weeklyQuizzes = digests.flatMap((d) => (d.questions ? [{
  kind: "digests" as const, slug: d.week, href: `/wire/digests/${d.week}/`, questions: d.questions,
  titles: Object.fromEntries(stories.filter((x) => d.questions?.some((q) => q.section === x.slug)).map((x) => [x.slug, x.title])),
  tags: [...new Set(stories.filter((x) => d.stories.includes(x.slug)).flatMap((x) => x.theme))],
}] : []));
