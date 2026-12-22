import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Providers } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NAV, PUBLIC_LAUNCH, SITE_URL } from "@/lib/site";
import "@/styles/globals.css";

const sans = localFont({
  variable: "--font-plex-sans",
  src: [
    { path: "../fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-sans-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
});
const mono = localFont({ variable: "--font-plex-mono", src: "../fonts/ibm-plex-mono-latin-400-normal.woff2", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Rampart", template: "%s · Rampart" },
  description: "Real breaches from the defender's side, verified security news and step-by-step playbooks.",
  robots: PUBLIC_LAUNCH ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <Providers>
          <a href="#main" className="skip">Skip to content</a>
          <header className="no-print border-b border-line bg-surface">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 py-2">
              <Link href="/" className="tap text-text">
                <Logo />
              </Link>
              <nav aria-label="Main" className="order-last flex w-full gap-x-5 overflow-x-auto text-base lg:order-none lg:w-auto lg:flex-1">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href} prefetch={false} className="tap shrink-0 justify-center text-muted hover:text-text">{n.label}</Link>
                ))}
              </nav>
              <div className="ml-auto"><ThemeToggle /></div>
            </div>
          </header>
          <main id="main" className="mx-auto max-w-7xl px-4 py-8">{children}</main>
          <footer className="no-print border-t border-line text-base text-muted">
            <div className="mx-auto flex max-w-7xl flex-wrap gap-x-6 px-4 py-4">
              <Link href="/about/" prefetch={false} className="tap">About and sources</Link>
              <Link href="/status/" prefetch={false} className="tap">Status</Link>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
