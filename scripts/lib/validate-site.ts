import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { cards, graph, quiz } from "../../src/lib/schemas";
import { findDiagrams, staleThemes } from "./diagrams";
import { checkGraph } from "./graph";
import { parsePage, type Page } from "./page";
import { checkCase, checkDigest, checkPlaybook, checkWire, domainAllowed, type Issue, type Refs } from "./rules";

export type FileIssue = Issue & { file: string };

const yaml = (file: string) => (existsSync(file) ? parse(readFileSync(file, "utf8")) : undefined);
const dirs = (p: string) =>
  existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
const files = (p: string) =>
  existsSync(p) ? readdirSync(p, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".md")).map((f) => path.join(p, f)) : [];

export function loadRefs(root = "."): Refs {
  const at = (p: string) => path.join(root, p);
  const attack = JSON.parse(readFileSync(at("data/attack/techniques.json"), "utf8"));
  const defend = JSON.parse(readFileSync(at("data/d3fend/techniques.json"), "utf8"));
  const registry = (yaml(at("automation/sources.yaml"))?.sources ?? []) as { homepage: string }[];
  const extra = Object.values((yaml(at("data/citation-domains.yaml")) ?? {}) as Record<string, string[]>).flat();
  const ids = (file: string) => new Set<string>(((yaml(at(file)) ?? []) as { id: string }[]).map((x) => x.id));
  return {
    attack: new Set(attack.techniques.map((t: { id: string }) => t.id)),
    retired: new Map(attack.retired.map((t: { id: string; replacedBy?: string }) => [t.id, t.replacedBy])),
    defend: new Set(defend.techniques.map((t: { id: string }) => t.id)),
    concepts: ids("data/concepts.yaml"),
    detours: ids("data/detours.yaml"),
    domains: [...registry.map((s) => new URL(s.homepage).hostname.replace(/^www\./, "")), ...extra],
    cases: new Set(dirs(at("content/cases"))),
    playbooks: new Set(dirs(at("content/playbooks"))),
  };
}

export function validateSite(root = "."): FileIssue[] {
  const refs = loadRefs(root);
  const out: FileIssue[] = [];
  const add = (file: string, issues: Issue[]) => out.push(...issues.map((i) => ({ ...i, file })));
  const fail = (file: string, rule: string, message: string) => add(file, [{ level: "error", rule, message }]);
  const page = (file: string, check: (p: Page) => Issue[]) => {
    if (!existsSync(file)) return void fail(file, "file", "missing");
    try {
      const p = parsePage(readFileSync(file, "utf8"));
      add(file, check(p));
      return p;
    } catch (e) {
      fail(file, "parse", (e as Error).message);
    }
  };

  for (const kind of ["cases", "playbooks"] as const)
    for (const slug of dirs(path.join(root, "content", kind))) {
      const base = path.join(root, "content", kind, slug);
      const p = page(path.join(base, "index.mdx"), (x) => (kind === "cases" ? checkCase(x, refs) : checkPlaybook(x, refs)));
      const titles = new Set(p?.sections.map((s) => s.title));
      const drills = { "quiz.yaml": quiz, "cards.yaml": cards } as const;
      for (const [name, schema] of Object.entries(drills)) {
        const file = path.join(base, name);
        const r = schema.safeParse(yaml(file));
        if (!r.success) fail(file, "drill", r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
        else
          for (const item of "questions" in r.data ? r.data.questions : r.data.cards)
            if (p && !titles.has(item.section)) fail(file, "drill", `${item.id} points at unknown section "${item.section}"`);
      }
      if (kind === "playbooks" && p) {
        const file = path.join(base, "graph.yaml");
        const r = graph.safeParse(yaml(file));
        const steps = [...p.body.matchAll(/<Step\b[^>]*\bid="([\w-]+)"/g)].map((m) => m[1] as string);
        if (!r.success) fail(file, "graph", r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
        else for (const message of checkGraph(r.data, steps)) fail(file, "graph", message);
      }
    }

  if (!out.some((i) => i.rule === "graph"))
    for (const d of findDiagrams(path.join(root, "content"))) {
      const stale = staleThemes(d, path.join(root, "public/diagrams"));
      if (stale.length)
        fail(`content/${d.kind}/${d.slug}`, "diagram-stale", `${d.name}: run npm run diagrams (${stale.join(", ")})`);
    }
  // Glossary entries carry a source and point at real concepts, like any other page.
  const phrases = new Set<string>();
  for (const t of (yaml(path.join(root, "data/glossary.yaml")) ?? []) as { id: string; match?: string[]; concept?: string; source?: { url: string } }[]) {
    if (!t.match?.length) fail("data/glossary.yaml", "match", `${t.id} has no words to link`);
    for (const m of t.match ?? []) if (phrases.has(m)) fail("data/glossary.yaml", "match", `${t.id}: "${m}" already belongs to another term`); else phrases.add(m);
    if (!t.source || !domainAllowed(t.source.url, refs.domains)) fail("data/glossary.yaml", "domain", `${t.id} has no source on the citation allowlist`);
    if (t.concept && !refs.concepts.has(t.concept)) fail("data/glossary.yaml", "concept", `${t.id}: ${t.concept} is not in data/concepts.yaml`);
  }
  const wire = files(path.join(root, "content/wire"));
  for (const file of wire) page(file, (p) => checkWire(p, refs));
  const stories = new Set(wire.map((f) => path.basename(f, ".md").replace(/^\d+-/, "")));
  for (const file of files(path.join(root, "content/digests"))) page(file, (p) => checkDigest(p, stories));
  return out;
}
