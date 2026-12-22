"use client";
import { useEffect, useRef, useState } from "react";
import { read, write } from "@/lib/storage";

const SIZES = [0.9, 1, 1.1, 1.2, 1.3];

/** Thin progress bar, A- / A+ control, and the "last read" note that Today shows. */
export function ReadingTools({ href, title }: { href: string; title: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(1);

  useEffect(() => {
    const saved = read<number>("reading-size", 1);
    const i = SIZES.indexOf(saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage is only known after hydration
    if (i !== -1) setSize(i);
    write("last-read", { href, title });
    const pages = read<string[]>("pages-read", []);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const done = max > 0 ? Math.min(1, scrollY / max) : 1;
      if (bar.current) bar.current.style.transform = `scaleX(${done})`;
      if (done > 0.85 && !pages.includes(href)) { pages.push(href); write("pages-read", pages); }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [href, title]);

  useEffect(() => { document.documentElement.style.setProperty("--reading-scale", String(SIZES[size])); }, [size]);
  const change = (by: number) => {
    const next = Math.min(SIZES.length - 1, Math.max(0, size + by));
    setSize(next);
    write("reading-size", SIZES[next]);
  };
  const button = "tap justify-center rounded-md border border-line bg-surface text-text disabled:opacity-50";
  return (
    <div className="no-print lg:col-span-full lg:row-start-1">
      <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-0 z-20 h-0.5 origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      <div className="mb-4 flex justify-end gap-2" role="group" aria-label="Reading size">
        <button type="button" className={button} onClick={() => change(-1)} disabled={size === 0} aria-label="A-, smaller text">A-</button>
        <button type="button" className={button} onClick={() => change(1)} disabled={size === SIZES.length - 1} aria-label="A+, larger text">A+</button>
      </div>
    </div>
  );
}
