import type { Metadata } from "next";
import { siteConfig } from "../../config";
import { PageReveal } from "../../components/page-reveal";
import { StuffsList } from "../../components/stuffs-list";
import { ThemeToggle } from "../../components/theme-toggle";
import { StylePicker } from "../../components/style-picker";

export const metadata: Metadata = {
  title: `Stuffs — ${siteConfig.myInfo.name}`,
  description: siteConfig.stuffs.intro,
  alternates: { canonical: "/stuffs" },
};

export default function Stuffs() {
  return (
    <PageReveal>
      <main>
        <StylePicker />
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
        <p className="bio" data-reveal="rise">{siteConfig.stuffs.intro}</p>
        <StuffsList />
      </main>
    </PageReveal>
  );
}
