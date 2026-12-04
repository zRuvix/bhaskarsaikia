import { siteConfig } from "../config";
import { TabTitle } from "../components/tab-title";
import { ClickSound } from "../components/click-sound";
import { CustomCursor } from "../components/custom-cursor";
import type { Metadata } from "next";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/istok-web/latin-400.css";
import "@fontsource/tangerine/latin-700.css";
import "./globals.css";

const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = process.env.SITE_URL || (deploymentHost && `https://${deploymentHost}`);

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: "/" } : undefined,
  title: `${siteConfig.myInfo.name} — ${siteConfig.site.titleSuffix}`,
  description: siteConfig.site.description,
  authors: [{ name: siteConfig.myInfo.name }],
};

const initializeAppearance = `
  document.documentElement.classList.add("js");
  var mode = ${JSON.stringify(siteConfig.theme.initial)};
  try { mode = localStorage.getItem(${JSON.stringify(siteConfig.theme.storageKey)}) || localStorage.getItem("arex-theme") || mode; } catch {}
  if (mode !== "light" && mode !== "dark") mode = "system";
  document.documentElement.dataset.themeMode = mode;
  document.documentElement.dataset.theme = mode === "system"
    ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : mode;
  var style = ${JSON.stringify(siteConfig.theme.initialStyle)};
  try { style = localStorage.getItem(${JSON.stringify(siteConfig.theme.styleStorageKey)}) || localStorage.getItem("arex-style") || style; } catch {}
  document.documentElement.dataset.style = ["cosmic", "snow"].includes(style) ? style : "default";
`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteConfig.site.language} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeAppearance }} /></head>
      <body>
        <ClickSound volume={siteConfig.sound.clickVolume} />
        <CustomCursor />
        <TabTitle awayTitle={siteConfig.site.awayTitle} />
        <noscript><style>{".introCurtain{display:none}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
