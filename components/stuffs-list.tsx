"use client";
import { siteConfig } from "../config";

import { useState, type CSSProperties } from "react";
import { transitionView } from "./transition-view";

const { items } = siteConfig.stuffs;
const filters = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "offer", label: "Offers" },
] as const;

type Filter = (typeof filters)[number]["id"];

export function StuffsList() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? items : items.filter(item => item.kind === filter);

  function choose(next: Filter) {
    if (next !== filter) transitionView("layout", () => setFilter(next));
  }

  return (
    <section aria-labelledby="stuffs">
      <div className="sectionHeading">
        <h2 id="stuffs" data-reveal="ink">{siteConfig.stuffs.heading}</h2>
        <div role="group" aria-label="Filter stuffs" className="stuffsFilters" data-reveal="rise">
          {filters.map(item => (
            <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="projects stuffs">
        {shown.map(item => (
          <article key={item.id} data-reveal="line" style={{ "--project-transition": `stuff-${item.id}` } as CSSProperties}>
            <div className="projectHeading">
              <h3>
                <a className="projectLink" href={item.url} target="_blank" rel="noreferrer">
                  {item.title}
                  <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 8 8 4M4.5 4H8v3.5" />
                  </svg>
                </a>
              </h3>
              <span className="stuffMeta">
                <span className="stuffKind" data-kind={item.kind}>{item.kind === "free" ? "Free" : "Offer"}</span>
                {item.category}
              </span>
            </div>
            <p>{item.description}</p>
          </article>
        ))}
        {shown.length === 0 && <p className="stuffsEmpty">Nothing here right now. Check back soon.</p>}
      </div>
    </section>
  );
}
