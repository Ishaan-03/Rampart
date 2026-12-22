import { compileSync } from "@mdx-js/mdx";
import { fromMarkdown } from "mdast-util-from-markdown";
import { describe, expect, it } from "vitest";
import { remarkSafe } from "../../src/lib/safe-markdown";

const mdx = (text: string) => () => compileSync(text, { remarkPlugins: [remarkSafe] });
const md = (text: string) => () => remarkSafe()(fromMarkdown(text), { fail: (why) => { throw new Error(why); } });

describe("remarkSafe", () => {
  it("accepts text, links and Rampart components", () => {
    expect(mdx('<Simple>\n\nPlain **text** and [a link](https://www.cisa.gov/x), [inside](/cases/a/) and [here](#steps).\n\n</Simple>\n\n<Step id="a" title="A" changesState>\n\nDo `{ x }`.\n\n</Step>')).not.toThrow();
    expect(md("Body with [a link](https://www.cisa.gov/).")).not.toThrow();
  });
  it.each([
    ["an export", "export const x = process.env", /import and export/],
    ["an import", 'import fs from "node:fs"', /import and export/],
    ["an expression", "Total: {process.env.TOKEN}", /code in \{ \}/],
    ["an unknown component", "<script>alert(1)</script>", /not a Rampart component/],
    ["an attribute with code", "<Simple title={process.env.TOKEN}>x</Simple>", /plain text/],
    ["a spread attribute", "<Simple {...globalThis}>x</Simple>", /plain text/],
    ["a script link", "[x](javascript:alert)", /link must start/],
    ["a protocol-relative link", "[x](//evil.example)", /link must start/],
    ["an image", "![x](https://example.com/x.png)", /images/],
  ])("rejects %s in MDX", (_, text, why) => expect(mdx(text)).toThrow(why));
  it.each([["raw HTML", "Hi <b>there</b>", /raw HTML/], ["a data link", "[x][1]\n\n[1]: data:text/html,x", /link must start/], ["a local file", "[x](../../.env)", /link must start/]])(
    "rejects %s in Wire text", (_, text, why) => expect(md(text)).toThrow(why));
});
