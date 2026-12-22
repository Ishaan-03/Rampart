import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { graph, type Graph } from "../../src/lib/schemas";
import { THEMES, type Theme, type Tokens } from "./tokens";

export interface DiagramSource { kind: "cases" | "playbooks"; slug: string; name: string; code: string }

/** Bump when the look changes, so every committed SVG counts as stale. */
const RENDER_VERSION = 3;

export const sourceHash = (code: string) =>
  createHash("sha256").update(`${RENDER_VERSION}\n${code.replace(/\r\n/g, "\n").trim()}`).digest("hex").slice(0, 16);

export const svgPath = (d: Pick<DiagramSource, "kind" | "slug" | "name">, theme: Theme, root = "public/diagrams") =>
  path.join(root, d.kind, d.slug, `${d.name}.${theme}.svg`);

const esc = (s: string) => s.replace(/"/g, "&quot;");
const human = (id: string) => id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Titles of the <Step> blocks, so that a box on the map says the same as the step. */
export const stepTitles = (mdx: string): Record<string, string> =>
  Object.fromEntries([...mdx.matchAll(/<Step id="([^"]+)" title="([^"]+)"/g)].map((m) => [m[1], m[2]]));

export function graphToMermaid(g: Graph, titles: Record<string, string> = {}): string {
  const id = (n: string) => `n_${n.replace(/-/g, "_")}`;
  const lines = ["flowchart TD"];
  for (const n of g.nodes) {
    const label = esc(n.label ?? (n.type === "done" ? "Done" : titles[n.step ?? ""] ?? human(n.step ?? n.id)));
    const shape = { step: `["${label}"]`, decision: `{"${label}"}`, stop: `[["${label}"]]:::fail`, done: `(["${label}"]):::good` }[n.type];
    lines.push(`  ${id(n.id)}${shape}`);
  }
  for (const e of g.edges) lines.push(`  ${id(e.from)} -->${e.when ? `|"${esc(e.when)}"|` : ""} ${id(e.to)}`);
  return lines.join("\n") + "\n";
}

const dirs = (p: string) =>
  existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];

export function findDiagrams(root = "content"): DiagramSource[] {
  const out: DiagramSource[] = [];
  for (const kind of ["cases", "playbooks"] as const)
    for (const slug of dirs(path.join(root, kind))) {
      const base = path.join(root, kind, slug);
      const folder = path.join(base, "diagrams");
      if (existsSync(folder))
        for (const f of readdirSync(folder).filter((f) => f.endsWith(".mmd")).sort())
          out.push({ kind, slug, name: f.slice(0, -4), code: readFileSync(path.join(folder, f), "utf8") });
      const graphFile = path.join(base, "graph.yaml");
      if (kind === "playbooks" && existsSync(graphFile))
        out.push({
          kind, slug, name: "map",
          code: graphToMermaid(graph.parse(parse(readFileSync(graphFile, "utf8"))), stepTitles(readFileSync(path.join(base, "index.mdx"), "utf8"))),
        });
    }
  return out;
}

export const staleThemes = (d: DiagramSource, root?: string): Theme[] =>
  THEMES.filter((theme) => {
    const file = svgPath(d, theme, root);
    return !existsSync(file) || !readFileSync(file, "utf8").slice(0, 400).includes(`data-source="${sourceHash(d.code)}"`);
  });

/** Class names available to every diagram: fail, good, inferred, attacker. */
export function styledSource(code: string, t: Tokens): string {
  return `${code.trim()}
classDef fail stroke:${t.failed},stroke-width:2.5px,color:${t.text},fill:${t.surface}
classDef good stroke:${t.confirmed},stroke-width:2.5px,color:${t.text},fill:${t.surface}
classDef inferred stroke:${t.inferred},stroke-width:1.5px,stroke-dasharray:5 4,color:${t.text},fill:${t.surface}
classDef attacker stroke:${t.failed},stroke-width:2.5px,color:${t.failed},fill:${t.bg}
`;
}

export const mermaidConfig = (t: Tokens) => ({
  startOnLoad: false,
  securityLevel: "strict",
  deterministicIds: true,
  theme: "base",
  htmlLabels: false,
  flowchart: { curve: "basis", padding: 14, nodeSpacing: 38, rankSpacing: 46 },
  themeVariables: {
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif', fontSize: "15px",
    background: t.bg, primaryColor: t.surface, primaryTextColor: t.text, primaryBorderColor: t.accent,
    lineColor: t.muted, textColor: t.text, clusterBkg: t.bg, clusterBorder: t.muted, titleColor: t.muted,
    edgeLabelBackground: t.bg, nodeTextColor: t.text,
  },
});

/** Mermaid 13 writes colours as attributes and no style block, so the blueprint look is added here. */
export const finishSvg = (svg: string, id: string, hash: string) =>
  svg
    .replace("<svg ", `<svg data-source="${hash}" `)
    .replace(">", `><style>#${id} .cluster rect{stroke-dasharray:7 5;rx:10px}#${id} .node rect{rx:7px}</style>`) + "\n";
