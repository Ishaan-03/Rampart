import { readFileSync } from "node:fs";
import type { Link, Root } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { visit } from "unist-util-visit";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { remarkGlossary, type Linkable } from "../../src/lib/glossary-links";

const terms: Linkable[] = [
  { id: "mfa", definition: "Two proofs.", match: ["MFA", "second factor"] },
  { id: "mfa-fatigue", definition: "Many prompts.", match: ["MFA fatigue"] },
  { id: "token", definition: "A key made of text.", match: ["token"] },
];
const links = (text: string, list = terms) => {
  const tree: Root = fromMarkdown(text);
  remarkGlossary(list)()(tree);
  const found: Link[] = [];
  visit(tree, "link", (n) => { found.push(n); });
  return found.map((l) => `${(l.children[0] as { value: string }).value} ${l.url}`);
};

describe("remarkGlossary", () => {
  it("links the first use only, with plurals and at the start of a sentence", () =>
    expect(links("Tokens open doors. A token is text. MFA helps. A second factor too.")).toEqual(["Tokens /glossary/#token", "MFA /glossary/#mfa"]));
  it("prefers the longer phrase", () => expect(links("Stop MFA fatigue with better MFA.")).toEqual(["MFA fatigue /glossary/#mfa-fatigue", "MFA /glossary/#mfa"]));
  it("leaves headings, code, links and parts of words alone", () =>
    expect(links("# MFA\n\n`token` [token](/x/) tokenise my-token api.token\n\n```\nMFA\n```")).toEqual(["token /x/"]));
  it("respects a link that the author already set", () => expect(links("A token. See [this](/glossary/#token).")).toEqual(["this /glossary/#token"]));
  it("puts the definition in the title", () => {
    const tree = fromMarkdown("One token.");
    remarkGlossary(terms)()(tree);
    visit(tree, "link", (n) => expect(n.title).toBe("A key made of text."));
    expect.assertions(1);
  });
  it("finds every phrase of the real glossary", () => {
    const real = parse(readFileSync("data/glossary.yaml", "utf8")) as Linkable[];
    for (const t of real) for (const m of t.match) expect(links(`The ${m} is here.`, real), m).toEqual([`${m} /glossary/#${t.id}`]);
  });
});
