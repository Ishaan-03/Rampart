"use client";
import { useEffect, useRef, useState } from "react";

interface Hit { url: string; meta: { title?: string }; excerpt: string }
interface Pagefind { debouncedSearch(q: string): Promise<{ results: { data(): Promise<Hit> }[] } | null> }

/** Pagefind marks matches with <mark>. Everything else in the excerpt is shown as text, never as HTML. */
const Excerpt = ({ html }: { html: string }) => {
  const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return html.split(/<mark>(.*?)<\/mark>/g).map((s, i) => (i % 2 ? <mark key={i} className="bg-surface-2 font-semibold text-text">{decode(s)}</mark> : decode(s)));
};

export function Search() {
  const engine = useRef<Promise<Pagefind> | null>(null);
  const latest = useRef("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [status, setStatus] = useState("Type to search every page. Search runs in your browser.");
  useEffect(() => {
    // The index is written after the build, so the bundler must not try to resolve it.
    const url = "/pagefind/pagefind.js";
    engine.current = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<Pagefind>;
    engine.current.catch(() => setStatus("Search could not load. Reload the page to try again."));
  }, []);
  const run = async (q: string) => {
    latest.current = q;
    if (!q.trim()) { setHits([]); return setStatus("Type to search every page."); }
    try {
      const found = await (await engine.current)?.debouncedSearch(q);
      if (!found || latest.current !== q) return;
      const data = await Promise.all(found.results.slice(0, 20).map((r) => r.data()));
      if (latest.current !== q) return;
      setHits(data);
      setStatus(found.results.length ? `${found.results.length} ${found.results.length === 1 ? "page" : "pages"} found` : "No page matches. Try a shorter word.");
    } catch { setStatus("Search could not load. Reload the page to try again."); }
  };
  return (
    <>
      <label className="block">Search Rampart
        <input type="search" className="mt-1 block min-h-11 w-full rounded-md border border-line bg-surface px-3" onChange={(e) => run(e.target.value)} />
      </label>
      <p role="status" className="text-base text-muted">{status}</p>
      <ul className="list-none space-y-4 pl-0">{hits.map((h) => <li key={h.url}><a href={h.url}>{h.meta.title ?? h.url}</a><p className="text-base"><Excerpt html={h.excerpt} /></p></li>)}</ul>
    </>
  );
}
