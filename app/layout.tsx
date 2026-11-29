import { siteConfig } from "../config";
import type { Metadata } from "next";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/istok-web/latin-400.css";
import "@fontsource/tangerine/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: `${siteConfig.myInfo.name} — ${siteConfig.site.titleSuffix}`,
  description: siteConfig.site.description,
};

const initializeAppearance = `
  try {
    document.documentElement.dataset.theme = localStorage.getItem(${JSON.stringify(siteConfig.theme.storageKey)}) || ${JSON.stringify(siteConfig.theme.initial)};
  } catch {}
`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteConfig.site.language} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeAppearance }} /></head>
      <body>
        <noscript><style>{".introCurtain{display:none}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
