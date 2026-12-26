import { describe, expect, it } from "vitest";
import { canonicalUrl, kevDiff, parseFeed, plain, type FeedSource } from "../../scripts/lib/feeds";
import { headline, headlines, judge, matchStory, outsideFence, related, relevance, sweepQueue, type Report } from "../../scripts/lib/wire";

const source: FeedSource = { id: "x", name: "X", tier: "T1", type: "rss", feed: "https://x.gov/f", homepage: "https://x.gov", lang: "en", licence: "", verified: "2026-01-01" };

describe("parseFeed", () => {
  it("reads RSS, cleans text and finds CVEs", () => {
    const [item, ...rest] = parseFeed(`<rss><channel>
      <item><title><![CDATA[Fix for <b>CVE-2026-12345</b> &amp; more]]></title><link>http://x.gov/a/?utm_source=rss#top</link><pubDate>Tue, 03 Mar 2026 10:00:00 GMT</pubDate><description>&lt;p&gt;Patch now&lt;/p&gt;</description></item>
      <item><title>No date</title><link>https://x.gov/b</link></item>
      <item><title>Bad link</title><link>javascript:alert(1)</link><pubDate>Tue, 03 Mar 2026 10:00:00 GMT</pubDate></item>
    </channel></rss>`, source);
    expect(rest).toEqual([]);
    expect(item).toMatchObject({ title: "Fix for CVE-2026-12345 & more", url: "https://x.gov/a", published: "2026-03-03T10:00:00.000Z", text: "Patch now", cves: ["CVE-2026-12345"] });
  });
  it("reads a feed with a single Atom entry", () =>
    expect(parseFeed(`<feed><entry><title>One</title><link rel="self" href="https://x.gov/self"/><link href="https://x.gov/one"/><updated>2026-03-03T10:00:00Z</updated></entry></feed>`, source)[0]?.url).toBe("https://x.gov/one"));
  it("reads JSON Feed with the full notice", () => {
    const body = JSON.stringify({ items: [
      { id: "CVE-2026-1234", url: "https://github.com/a/b/issues/1", summary: "Short", content_text: "Affected: < 1.2.3\nFixed: > 1.2.2", date_published: "2026-12-19T00:01:09Z" },
      { id: "no link", date_published: "2026-12-19T00:01:09Z" },
    ] });
    expect(parseFeed(body, { ...source, type: "json" })).toMatchObject([{ title: "CVE-2026-1234", url: "https://github.com/a/b/issues/1", text: "Short. Affected: < 1.2.3 Fixed: > 1.2.2", cves: ["CVE-2026-1234"] }]);
  });
  it("does not expand entities declared by the feed", () =>
    expect(parseFeed(`<!DOCTYPE r [<!ENTITY a "boom">]><rss><channel><item><title>T &a;</title><link>https://x.gov/a</link><pubDate>2026-03-03</pubDate></item></channel></rss>`, source)[0]?.title).not.toContain("boom"));
  it("drops script content", () => expect(plain("a<script>evil()</script>b")).toBe("a b"));
  it("treats tracking links as the same page", () => expect(canonicalUrl("http://a.com/x/?utm_medium=1&id=2")).toBe("https://a.com/x?id=2"));
});

it("kevDiff returns only new entries and flags the owner's stack", () => {
  const v = (cveID: string, vendorProject: string) => ({ cveID, vendorProject, product: "P", vulnerabilityName: "N", dateAdded: "2026-01-01", dueDate: "2026-01-02" });
  expect(kevDiff([v("CVE-1", "Old"), v("CVE-2", "Docker"), v("CVE-3", "Acme")], ["CVE-1"]).map((k) => [k.cve, k.inStack])).toEqual([["CVE-2", true], ["CVE-3", false]]);
});

describe("matchStory", () => {
  const stories = [{ slug: "acme", title: "Acme confirms breach of customer records", urls: ["https://a.com/1"], cves: ["CVE-2026-1111"] }];
  const m = (title: string, url = "https://b.com/2", cves: string[] = []) => matchStory({ title, url, cves }, stories)?.slug;
  it("matches the same link", () => expect(m("Other words", "https://a.com/1")).toBe("acme"));
  it("matches a close title", () => expect(m("Acme confirms breach of customer records today")).toBe("acme"));
  it("matches a shared CVE with a related title", () => expect(m("Acme breach traced to flaw", undefined, ["CVE-2026-1111"])).toBe("acme"));
  it("keeps apart a shared CVE in an unrelated story", () => expect(m("Hospital network goes offline", undefined, ["CVE-2026-1111"])).toBeUndefined());
});

describe("relevance", () => {
  const r = (title: string, cves: string[] = [], kev: string[] = []) => relevance({ title, text: "", cves }, new Set(kev));
  it("passes a cloud identity story", () => expect(r("Stolen OAuth credentials opened AWS accounts")).toBeGreaterThanOrEqual(5));
  it("holds back an unrelated flaw", () => expect(r("Printer driver crash fixed")).toBeLessThan(5));
  it("lifts a flaw under active exploitation", () => expect(r("Docker flaw", ["CVE-1"], ["CVE-1"])).toBeGreaterThanOrEqual(5));
  it("sees active exploitation in the words, and counts a second outlet", () => {
    const title = "ServiceNow warns of AI Platform zero-day exploited in attacks";
    expect(r(title)).toBeLessThan(5);
    expect(relevance({ title, text: "", cves: [] }, new Set(), true)).toBeGreaterThanOrEqual(5);
  });
  it("does not lift gossip because two outlets have it", () => expect(relevance({ title: "Vendor hires a new CEO", text: "", cves: [] }, new Set(), true)).toBeLessThan(5));
});

describe("related", () => {
  const i = (source: string, title: string, published = "2026-12-23T10:00:00Z", cves: string[] = []) => ({ source, title, url: `https://${source}.com/${title.length}`, published, cves });
  const [a, b] = [i("a", "ServiceNow warns of zero-day exploited in attacks"), i("b", "CISA Calls for Urgent Patching of ServiceNow Flaw Exploited as Zero-Day")];
  it("finds the same name at another outlet", () => expect(related(a, [a, b])).toEqual([b]));
  it("ignores the same outlet, common words and old stories", () =>
    expect(related(b, [b, i("b", "ServiceNow fixes it"), i("c", "Three Flaws Exploited as Zero-Day"), i("d", "ServiceNow grows", "2026-12-01T10:00:00Z")])).toEqual([]));
  it("matches a shared CVE", () => expect(related(i("a", "One", undefined, ["CVE-2026-1234"]), [i("b", "Two", undefined, ["CVE-2026-1234"])])).toHaveLength(1));
});

describe("judge", () => {
  const press = (publisher: string, extra: Partial<Report> = {}): Report => ({ publisher, tier: "T2", url: "u", ...extra });
  const gov: Report = { publisher: "Gov", tier: "T1", url: "u" };
  const victim = (denies = false): Report => ({ publisher: "Acme", tier: "T1", url: "u", victim: true, denies });
  it("publishes tier 1 as official", () => expect(judge([gov])).toMatchObject({ trust: "official" }));
  it("holds a single press report", () => expect(judge([press("A")]).publish).toBe(false));
  it("publishes two independent outlets", () => expect(judge([press("A"), press("B")])).toMatchObject({ trust: "reported" }));
  it("counts two outlets with one original as one", () => expect(judge([press("A", { basedOn: "Z" }), press("B", { basedOn: "Z" })]).publish).toBe(false));
  it("marks a denied but corroborated story as disputed", () => expect(judge([press("A"), press("B"), victim(true)])).toMatchObject({ trust: "disputed" }));
  it("never publishes an attacker's claim on press alone", () => expect(judge([press("A"), press("B")], { byAttacker: true }).publish).toBe(false));
  it("does not treat a denial as confirmation of an attacker's claim", () => expect(judge([press("A"), press("B"), victim(true)], { byAttacker: true }).publish).toBe(false));
  it("publishes an attacker's claim once the victim confirms", () => expect(judge([press("A"), victim()], { byAttacker: true })).toMatchObject({ trust: "official" }));
  it("publishes research only for a team's own findings", () => {
    expect(judge([{ publisher: "Lab", tier: "T3", url: "u", ownFindings: true }])).toMatchObject({ trust: "research" });
    expect(judge([{ publisher: "Lab", tier: "T3", url: "u" }]).publish).toBe(false);
  });
});

it("drops queue entries after 72 hours", () => {
  const q = (firstQueued: string) => ({ url: "u", title: "t", firstQueued });
  const { keep, dropped } = sweepQueue([q("2026-03-01T00:00:00Z"), q("2026-03-03T00:00:00Z")], new Date("2026-03-04T01:00:00Z"));
  expect([keep.length, dropped.length]).toEqual([1, 1]);
});

it("the path fence catches anything outside the allowed folders", () => {
  expect(outsideFence(["content/wire/2026/03/01-a.md", "automation/state/run-log.jsonl"], "wire")).toEqual([]);
  expect(outsideFence([".github/workflows/ci.yml", "content/wire/../../package.json", "content/wirefoo/a.md"], "wire")).toHaveLength(3);
  expect(outsideFence(["automation/backlog.yaml.bak"], "content")).toHaveLength(1);
});

describe("headline mode", () => {
  const item = (url: string, relevance = 6, tier: "T1" | "T2" = "T1") => ({ url, relevance, tier });
  const domains = ["cisa.gov", "github.com/kubernetes"];
  it("drops a link that the validator would reject and keeps the rest", () =>
    expect(headlines([item("https://github.com/someone/x"), item("https://www.cisa.gov/a"), item("https://github.com/kubernetes/kubernetes/issues/1")], domains).map((i) => i.url))
      .toEqual(["https://www.cisa.gov/a", "https://github.com/kubernetes/kubernetes/issues/1"]));
  it("publishes only official and relevant items, and stops at the maximum", () =>
    expect(headlines([item("https://cisa.gov/1", 4), item("https://cisa.gov/2", 9, "T2"), item("https://cisa.gov/3"), item("https://cisa.gov/4"), item("https://cisa.gov/5")], domains, 2).map((i) => i.url))
      .toEqual(["https://cisa.gov/3", "https://cisa.gov/4"]));
  it("explains a title that is only a number", () => {
    expect(headline("CVE-2026-1", "Kubernetes CVE feed")).toBe("CVE-2026-1: new notice in the Kubernetes CVE feed");
    expect(headline("Issue with CVE-2026-1 ", "X")).toBe("Issue with CVE-2026-1");
    expect(headline("a".repeat(200), "X")).toHaveLength(110);
  });
});
