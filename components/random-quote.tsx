"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "../config";

export function RandomQuote() {
  const [entry, setEntry] = useState<{ quote: string; author: string }>(siteConfig.quotes.fallback);

  useEffect(() => {
    const controller = new AbortController();

    async function loadQuote() {
      try {
        const response = await fetch(siteConfig.quotes.endpoint, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!Array.isArray(data) || controller.signal.aborted) return;
        const entry = data.find(item =>
          typeof item?.quote === "string" && item.quote.trim().length > 0 &&
          item.quote.trim().length <= siteConfig.quotes.maxLength &&
          typeof item.author === "string" && item.author.trim().length > 0
        );
        if (entry) setEntry({ quote: entry.quote.trim(), author: entry.author.trim() });
      } catch {
        // The locally rendered quote also works offline.
      }
    }

    void loadQuote();
    return () => controller.abort();
  }, []);

  return (
    <figure className="randomQuote">
      <blockquote data-reveal="ink">“{entry.quote}”</blockquote>
      <figcaption data-reveal="rise">{entry.author}</figcaption>
    </figure>
  );
}
