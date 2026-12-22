/** Flip PUBLIC_LAUNCH to true to let search engines in. Off by default (docs/SPEC.md, section 4). */
export const PUBLIC_LAUNCH = process.env.PUBLIC_LAUNCH === "true";
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

export const NAV = [
  { href: "/", label: "Today" },
  { href: "/cases/", label: "Casebook" },
  { href: "/wire/", label: "Wire" },
  { href: "/playbooks/", label: "Field Manual" },
  { href: "/drills/", label: "Drills" },
  { href: "/explore/", label: "Explore" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/equivalents/", label: "Equivalents" },
  { href: "/search/", label: "Search" },
] as const;
