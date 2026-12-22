import type { Nodes, Root } from "mdast";
import { visit } from "unist-util-visit";

/** The only components a page may use. Anything else in the text is a mistake or an attack. */
const COMPONENTS = new Set(["Simple", "GoDeeper", "Diagram", "Evidence", "Step", "Rollback", "Equivalents", "Confidence", "Outcome", "Timeline", "Cite"]);
type Mdx = { type: string; name?: string | null; attributes?: { type: string; value?: unknown }[] };

function problem(node: Nodes | Mdx): string | undefined {
  const n = node as Mdx & { url?: string };
  if (n.type === "html") return "raw HTML is not allowed";
  if (n.type === "mdxjsEsm") return "import and export are not allowed";
  if (n.type === "mdxFlowExpression" || n.type === "mdxTextExpression") return "code in { } is not allowed";
  if (n.type === "image" || n.type === "imageReference") return "images are not allowed, draw a diagram";
  if ((n.type === "link" || n.type === "definition") && !/^(https:\/\/|\/(?!\/)|#)/.test(n.url ?? "")) return `link must start with https:// or /: ${n.url}`;
  if (n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement") {
    if (!COMPONENTS.has(n.name ?? "")) return `<${n.name ?? ""}> is not a Rampart component`;
    if (n.attributes?.some((a) => a.type !== "mdxJsxAttribute" || (a.value !== null && typeof a.value === "object"))) return `<${n.name}> attributes must be plain text`;
  }
}

/** MDX is code, and the text is written by a model that reads the web. This keeps pages to text and known components. */
export function remarkSafe() {
  return (tree: Root, file: { fail(reason: string, node?: Nodes): never }) =>
    visit(tree, (node) => {
      const why = problem(node);
      if (why) file.fail(why, node);
    });
}
