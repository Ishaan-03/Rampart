import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";
import { defineCollection, defineConfig, s } from "velite";
import { parse } from "yaml";
import { cards, caseStudy, digest, graph, playbook, quiz, wireItem } from "./src/lib/schemas";
import { type Linkable, remarkGlossary } from "./src/lib/glossary-links";
import { remarkSafe } from "./src/lib/safe-markdown";

/** Turns [s1] or [s1, s2] in the text into links to the page's source list. */
function remarkCitations() {
  return (tree: Root) =>
    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined || !/\[s\d/.test(node.value)) return;
      const parts = node.value.split(/(\[s\d+(?:,\s*s\d+)*\])/).filter(Boolean);
      const nodes = parts.map((value) => {
        const ids = /^\[(s\d+(?:,\s*s\d+)*)\]$/.exec(value)?.[1];
        return ids
          ? { type: "mdxJsxTextElement", name: "Cite", attributes: [{ type: "mdxJsxAttribute", name: "ids", value: ids }], children: [] }
          : { type: "text", value };
      });
      parent.children.splice(index, 1, ...(nodes as never[]));
      return index + nodes.length;
    });
}

/** "cases/some-breach/index" gives "some-breach". Velite drops "/index" by default, which would give "cases". */
const slugFromDir = (p: string) => p.split("/").at(-2) ?? p;
const page = { body: s.mdx(), toc: s.toc(), metadata: s.metadata(), file: s.path({ removeIndex: false }) };
const withSlug = <T extends { file: string }>(d: T) => ({ ...d, slug: slugFromDir(d.file) });

const glossary = remarkGlossary(parse(readFileSync("data/glossary.yaml", "utf8")) as Linkable[]);
const root = process.env.RAMPART_CONTENT ?? "content";

export default defineConfig({
  // Tests build the site from fixtures by pointing this at another folder.
  root,
  output: { data: ".velite", assets: "public/static", base: "/static/", clean: true },
  mdx: { remarkPlugins: [remarkSafe, glossary, remarkCitations], copyLinkedFiles: false },
  markdown: { remarkPlugins: [remarkSafe, glossary], copyLinkedFiles: false },
  collections: {
    cases: defineCollection({ name: "Case", pattern: "cases/*/index.mdx", schema: caseStudy.extend(page).transform(withSlug) }),
    playbooks: defineCollection({ name: "Playbook", pattern: "playbooks/*/index.mdx", schema: playbook.extend(page).transform(withSlug) }),
    wire: defineCollection({
      name: "Wire",
      pattern: "wire/**/*.md",
      schema: wireItem.extend({ body: s.markdown(), file: s.path({ removeIndex: false }) }).transform((d) => ({ ...d, slug: path.posix.basename(d.file).replace(/^\d+-/, "") })),
    }),
    digests: defineCollection({ name: "Digest", pattern: "digests/*.md", schema: digest.extend({ body: s.markdown() }) }),
    quizzes: defineCollection({ name: "QuizFile", pattern: "{cases,playbooks}/*/quiz.yaml", schema: quiz.extend({ file: s.path({ removeIndex: false }) }).transform((d) => ({ ...d, slug: slugFromDir(d.file) })) }),
    cards: defineCollection({ name: "CardFile", pattern: "{cases,playbooks}/*/cards.yaml", schema: cards.extend({ file: s.path({ removeIndex: false }) }).transform((d) => ({ ...d, slug: slugFromDir(d.file) })) }),
    graphs: defineCollection({ name: "GraphFile", pattern: "playbooks/*/graph.yaml", schema: graph.extend({ file: s.path({ removeIndex: false }) }).transform((d) => ({ ...d, slug: slugFromDir(d.file) })) }),
  },
  // Velite drops a broken page with a message and still succeeds, so a page could vanish from the site unnoticed.
  // Its strict mode is no help, because it also rejects a Wire item with an empty body.
  prepare: (data) => {
    const files = globSync("{cases,playbooks}/*/{index.mdx,quiz.yaml,cards.yaml,graph.yaml}", { cwd: root }).length + globSync("{wire/**,digests}/*.md", { cwd: root }).length;
    const pages = Object.values(data).flat().length;
    if (files !== pages) throw new Error(`${files - pages} of ${files} content files have errors, listed above.`);
  },
});
