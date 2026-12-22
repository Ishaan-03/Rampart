import type { Root } from "mdast";
import { SKIP, visit } from "unist-util-visit";

export interface Linkable { id: string; definition: string; match: string[] }

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** One pattern for all phrases, longest first, so "MFA fatigue" wins over "MFA". Only phrases in small letters may start a sentence. */
function pattern(phrases: string[]) {
  const sources = [...phrases].sort((a, b) => b.length - a.length).map((p) =>
    p === p.toLowerCase() ? `[${p.charAt(0)}${p.charAt(0).toUpperCase()}]${escape(p.slice(1))}` : escape(p));
  return new RegExp(`(?<![\\w/@.-])(${sources.join("|")})(?:s|es)?(?![\\w/@-])`, "g");
}

/** Links the first use of each glossary term on a page. Headings, code and existing links stay as they are. */
export function remarkGlossary(terms: Linkable[]) {
  const byPhrase = new Map(terms.flatMap((t) => t.match.map((m) => [m, t] as const)));
  const re = pattern([...byPhrase.keys()]);
  return () => (tree: Root) => {
    const seen = new Set<string>();
    visit(tree, "link", (n) => { const id = /^\/glossary\/#(.+)$/.exec(n.url)?.[1]; if (id) seen.add(id); });
    visit(tree, (node, index, parent) => {
      if (["heading", "link", "linkReference"].includes(node.type)) return SKIP;
      if (node.type !== "text" || !parent || index === undefined) return;
      const nodes: object[] = [];
      let from = 0;
      for (const m of node.value.matchAll(re)) {
        const term = byPhrase.get(m[1] as string) ?? byPhrase.get(lowerFirst(m[1] as string));
        if (!term || seen.has(term.id)) continue;
        seen.add(term.id);
        nodes.push(
          { type: "text", value: node.value.slice(from, m.index) },
          { type: "link", url: `/glossary/#${term.id}`, title: term.definition, data: { hProperties: { className: ["term"] } }, children: [{ type: "text", value: m[0] }] },
        );
        from = m.index + m[0].length;
      }
      if (!nodes.length) return;
      nodes.push({ type: "text", value: node.value.slice(from) });
      parent.children.splice(index, 1, ...(nodes as never[]));
      return index + nodes.length;
    });
  };
}
