import type { Metadata } from "next";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/istok-web/latin-400.css";
import "@fontsource/tangerine/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bhaskar — Design & development",
  description: "A portfolio of interface, typography and motion studies.",
};

const initializeAppearance = `
  try {
    document.documentElement.dataset.theme = localStorage.getItem('arex-theme') || 'dark';
  } catch {}
`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeAppearance }} /></head>
      <body>
        <noscript><style>{".introCurtain{display:none}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
