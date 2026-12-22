import { describe, expect, it } from "vitest";
import { countWords, parsePage, type Page } from "../../scripts/lib/page";
import { CASE_SECTIONS, checkCase, checkDigest, checkPlaybook, checkWire, domainAllowed, PLAYBOOK_SECTIONS, type Refs } from "../../scripts/lib/rules";

const refs: Refs = {
  attack: new Set(["T1530"]), retired: new Map([["T1562.008", "T1685.002"]]), defend: new Set(["D3-MFA"]),
  concepts: new Set(["identity.workload-role", "logging.audit-trail"]), domains: ["example.gov", "press-a.com", "press-b.com"],
  cases: new Set(["some-case"]), playbooks: new Set(["one", "two"]), detours: new Set(["no-permission"]),
};
const src = (n: number, over = {}) => ({
  id: `s${n}`, title: "T", url: "https://www.example.gov/a", publisher: "Example", tier: "T1", published: "2024-01-01", supports: ["story"], ...over,
});
const tags = { role: ["iam"], theme: ["identity"], concept: ["identity.workload-role", "logging.audit-trail"], attack: ["T1530"], defend: ["D3-MFA"], csf: ["PR"] };
const explainBack = { prompt: "p", reference: "r", rubric: ["a", "b", "c", "d"] };
const filler = Array.from({ length: 24 }, () => "The team kept short notes about each part.").join(" ");
type Data = Record<string, any>;

// structuredClone in run() keeps one test's edits out of the next.
const goodCase = (): { data: Data; sections: { title: string; body: string }[] } => ({
  data: {
    title: "T", summary: "S", org: "O", sector: "tech", region: "us", incident: { disclosed: "2024-01-01" }, discoveredBy: "internal",
    platforms: ["AWS"], ...tags, confidence: "confirmed",
    layers: ["identity", "network", "data"].map((layer) => ({ layer, outcome: "failed", why: "w", sources: ["s1"] })),
    rewind: [0, 1].map(() => ({ situation: "s", choices: ["a", "b", "c"], best: 0, feedback: "f" })),
    explainBack, playbooks: ["one", "two"], lastVerified: "2024-01-01", sources: [1, 2, 3, 4].map((n) => src(n)), status: "published",
  },
  sections: CASE_SECTIONS.map((title, i) => ({
    title,
    body: `\n<Simple>Like a door.</Simple>\n\n${filler} [s1, s2] ${filler.slice(0, 210)} [s3] [s4]\n` +
      (i === 1 ? '<Diagram name="before" />\n' : i === 3 ? '<Diagram name="attack-path" />\n' : i === 6 ? '<Diagram name="after" />\n' : ""),
  })),
});
const goodPlaybook = () => ({
  data: {
    code: "CS3", title: "T", summary: "S", trigger: "t", difficulty: "intern-ready", timeBox: "1 h", risk: "read-only", tools: ["a"], access: ["b"],
    ...tags, detours: ["no-permission"], cases: ["some-case"], interview: { question: "q", answer: "a" }, explainBack,
    lastVerified: "2024-01-01", sources: [1, 2, 3].map((n) => src(n)), status: "published",
  } as Data,
  sections: PLAYBOOK_SECTIONS.map((title) => ({ title, body: `\n<Simple>Like a door.</Simple>\n\n${filler} [s1] [s2] [s3]\n` })),
});
const goodWire = () => ({
  data: {
    title: "T", firstSeen: "2024-01-01", published: "2024-01-01", trust: "official", relevance: 7, role: ["iam"], theme: ["identity"],
    concept: ["identity.workload-role"], summary: "Short.", whyItMatters: "Because.", sources: [src(1)], story: "a-story",
  } as Data,
  sections: [] as { title: string; body: string }[],
});
const toPage = (p: { data: Data; sections: { title: string; body: string }[] }): Page => ({
  data: p.data, sections: p.sections, body: p.sections.map((s) => `## ${s.title}${s.body}`).join("\n"),
});
const run = <T extends { data: Data; sections: { title: string; body: string }[] }>(
  make: () => T, check: (p: Page, r: Refs) => { level: string; rule: string; message: string }[], change: (p: T) => void = () => {},
) => { const p = structuredClone(make()); change(p); return check(toPage(p), refs).filter((i) => i.level === "error"); };
const rules = (issues: { rule: string }[]) => issues.map((i) => i.rule);

describe("case study rules", () => {
  const c = (f?: (p: ReturnType<typeof goodCase>) => void) => run(goodCase, checkCase, f);
  it("accepts a good page", () => expect(c()).toEqual([]));
  const cases: [string, (p: ReturnType<typeof goodCase>) => void][] = [
    ["schema", (p) => { delete p.data.confidence; }],
    ["sections", (p) => { p.sections.splice(4, 1); }],
    ["sections", (p) => { p.sections.reverse(); }],
    ["simple-first", (p) => { p.sections[2]!.body = filler + " [s1]"; }],
    ["evidence", (p) => { p.sections[2]!.body = p.sections[2]!.body.replace(/\[s.*?\]/g, ""); }],
    ["citation-missing", (p) => { p.sections[0]!.body += " [s9]"; }],
    ["citation-missing", (p) => { p.data.layers[0].sources = ["s9"]; }],
    ["source-id", (p) => { p.data.sources[1].id = "s1"; }],
    ["domain", (p) => { p.data.sources[0].url = "https://notexample.gov/a"; }],
    ["attack-id", (p) => { p.data.attack = ["T9999"]; }],
    ["defend-id", (p) => { p.data.defend = ["D3-NOPE"]; }],
    ["concept", (p) => { p.data.concept[0] = "made.up"; }],
    ["cross-link", (p) => { p.data.playbooks = ["one", "ghost"]; }],
    ["diagram-missing", (p) => { p.sections[6]!.body = p.sections[6]!.body.replace(/<Diagram.*/, ""); }],
    ["label", (p) => { p.sections[1]!.body += ' <Confidence level="mostly-confirmed" />'; }],
    ["label", (p) => { p.sections[3]!.body += ' <Outcome value="broken" />'; }],
    ["word-count", (p) => { p.sections.forEach((s) => { s.body = "\n<Simple>x</Simple> [s1]\n"; }); }],
    ["banned-link", (p) => { p.sections[0]!.body += " https://github.com/someone/cve-2024-1-exploit"; }],
    ["banned-link", (p) => { p.sections[0]!.body += " https://www.exploit-db.com/x"; }],
    ["long-quote", (p) => { p.sections[0]!.body += ` “${Array(15).fill("word").join(" ")}”`; }],
  ];
  it.each(cases)("%s fails", (rule, change) => expect(rules(c(change))).toContain(rule));
  it("names the replacement of a retired technique", () =>
    expect(c((p) => { p.data.attack = ["T1562.008"]; })[0]?.message).toMatch(/use T1685\.002/));
});

describe("playbook rules", () => {
  const p = (f?: (x: ReturnType<typeof goodPlaybook>) => void) => run(goodPlaybook, checkPlaybook, f);
  it("accepts a good page", () => expect(p()).toEqual([]));
  it("needs a real case study", () => expect(rules(p((x) => { x.data.cases = ["ghost"]; }))).toContain("cross-link"));
  it("needs a rollback on state-changing steps", () => {
    expect(rules(p((x) => { x.sections[4]!.body += '<Step id="a" changesState>Do it</Step>'; }))).toContain("rollback");
    expect(p((x) => { x.sections[4]!.body += '<Step id="a" changesState>Do it <Rollback>Undo</Rollback></Step>'; })).toEqual([]);
  });
});

describe("wire rules", () => {
  const w = (f?: (x: ReturnType<typeof goodWire>) => void) => run(goodWire, checkWire, f);
  const press = (n: number, who: string) => src(n, { tier: "T2", publisher: who, url: `https://press-${who}.com/x` });
  it("accepts an official item", () => expect(w()).toEqual([]));
  it("blocks a single press report", () =>
    expect(rules(w((x) => { x.data.trust = "reported"; x.data.sources = [press(1, "a")]; }))).toContain("trust"));
  it("blocks two stories from one outlet", () =>
    expect(rules(w((x) => { x.data.trust = "reported"; x.data.sources = [press(1, "a"), press(2, "a")]; }))).toContain("trust"));
  it("accepts two independent outlets", () =>
    expect(w((x) => { x.data.trust = "reported"; x.data.sources = [press(1, "a"), press(2, "b")]; })).toEqual([]));
  it("blocks Official without a tier 1 source", () =>
    expect(rules(w((x) => { x.data.sources = [press(1, "a")]; }))).toContain("trust"));
});

describe("digest rules", () => {
  const d = (change = {}) => checkDigest({ data: { week: "2027-w02", published: "2027-01-17", stories: ["a"], kevCount: 2, trend: "Quiet.", ...change }, body: "", sections: [] }, new Set(["a", "b"]));
  const questions = (section: string) => [1, 2, 3, 4, 5].map((n) => ({ id: `q${n}`, question: "?", section, options: [1, 2, 3].map((o) => ({ text: `${o}`, correct: o === 1, why: "x" })) }));
  it("accepts real stories and an optional quiz", () => { expect(d()).toEqual([]); expect(d({ questions: questions("b") })).toEqual([]); });
  it("blocks a story or a question that points nowhere", () => {
    expect(rules(d({ stories: ["ghost"] }))).toEqual(["cross-link"]);
    expect(rules(d({ questions: questions("ghost") }))).toEqual(["cross-link"]);
  });
  it("wants exactly five questions", () => expect(rules(d({ questions: questions("a").slice(1) }))).toContain("schema"));
});

describe("parsePage", () => {
  it("ignores headings inside code fences", () =>
    expect(parsePage("---\na: 1\n---\n## One\n```bash\n## not a heading\n```\n## Two\n").sections.map((s) => s.title)).toEqual(["One", "Two"]));
  it("does not count code or citations as words", () => expect(countWords("Two words [s1] `code here`")).toBe(2));
});

describe("domainAllowed", () => {
  const list = ["example.gov", "github.com/OWASP"];
  it("accepts a domain and its subdomains, not a lookalike", () => {
    expect(["https://example.gov/a", "https://www.example.gov"].every((u) => domainAllowed(u, list))).toBe(true);
    expect(domainAllowed("https://notexample.gov/a", list)).toBe(false);
  });
  it("accepts one owner on a shared host, nobody else", () => {
    expect(domainAllowed("https://github.com/owasp/CheatSheetSeries/blob/master/a.md", list)).toBe(true);
    for (const u of ["https://github.com/OWASP-fake/a", "https://github.com/someone/OWASP", "https://github.com", "https://gist.github.com/OWASP"])
      expect(domainAllowed(u, list)).toBe(false);
  });
});
