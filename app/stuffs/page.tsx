import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { siteConfig } from "../../config";
import { PageReveal } from "../../components/page-reveal";
import { StuffsList } from "../../components/stuffs-list";
import { StuffsBackdrop } from "../../components/stuffs-backdrop";
import { ThemeToggle } from "../../components/theme-toggle";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

const title = `Stuffs — ${siteConfig.myInfo.name}`;
const description = `${siteConfig.stuffs.intro} Free tools, domains and deals picked by ${siteConfig.myInfo.name}.`;

export const metadata: Metadata = {
  title,
  description,
  keywords: ["free stuff", "deals", "offers", "promo codes", "free domains", "developer tools"],
  alternates: { canonical: "/stuffs" },
  openGraph: {
    type: "website",
    url: "/stuffs",
    siteName: siteConfig.myInfo.name,
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: `@${siteConfig.socials.x}`,
  },
};

export default function Stuffs() {
  const { items, heading, intro } = siteConfig.stuffs;
  const free = items.filter(item => item.kind === "free").length;
  return (
    <PageReveal className={`stuffsPage ${bricolage.variable}`}>
      <StuffsBackdrop />
      <main className="stuffsMain">
        <header className="stuffsHeader">
          <a className="stuffsBack" href="/" data-reveal="rise">
            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7.5 3 4.5 6l3 3" />
            </svg>
            {siteConfig.myInfo.name}
          </a>
          <ThemeToggle />
        </header>

        <div className="stuffsHero">
          <h1 data-reveal="ink">{heading}</h1>
          <p data-reveal="rise">{intro}</p>
          {items.length > 0 && (
            <p className="stuffsTally" data-reveal="rise">
              <span>{items.length} {items.length === 1 ? "thing" : "things"}</span>
              <span>{free} free</span>
            </p>
          )}
        </div>

        <StuffsList />

        <footer className="stuffsFooter" data-reveal="rise">
          <a href="/">← back to {siteConfig.myInfo.name}</a>
        </footer>
      </main>
    </PageReveal>
  );
}
