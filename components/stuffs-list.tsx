"use client";
import { siteConfig } from "../config";

import { useState, type CSSProperties, type PointerEvent } from "react";
import { transitionView } from "./transition-view";

const { items } = siteConfig.stuffs;
const filters = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "offer", label: "Offers" },
] as const;

type Filter = (typeof filters)[number]["id"];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches;

/** Tilt the card toward the pointer and move its glare with it. */
function tilt(event: PointerEvent<HTMLElement>) {
  if (calm()) return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  card.style.setProperty("--rx", `${(.5 - y) * 6}deg`);
  card.style.setProperty("--ry", `${(x - .5) * 8}deg`);
  card.style.setProperty("--gx", `${x * 100}%`);
  card.style.setProperty("--gy", `${y * 100}%`);
}

function settle(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  for (const name of ["--rx", "--ry", "--gx", "--gy"]) card.style.removeProperty(name);
}

export function StuffsList() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? items : items.filter(item => item.kind === filter);
  const count = (id: Filter) => id === "all" ? items.length : items.filter(item => item.kind === id).length;

  function choose(next: Filter) {
    if (next !== filter) transitionView("layout", () => setFilter(next));
  }

  return (
    <section className="stuffsShowcase" aria-label="Stuffs">
      <div role="group" aria-label="Filter stuffs" className="stuffsFilters" data-reveal="rise">
        {filters.map(item => (
          <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
            {item.label}
            <small>{count(item.id)}</small>
          </button>
        ))}
      </div>

      <ul className="stuffsGrid">
        {shown.map((item, index) => (
          <li key={item.id} data-reveal="rise" data-featured={index === 0 ? "" : undefined}
            style={{ "--stuff-transition": `stuff-${item.id}` } as CSSProperties}>
            <a className="stuffCard" href={item.url} target="_blank" rel="noreferrer"
              onPointerMove={tilt} onPointerLeave={settle}>
              <span className="stuffFrame">
                <img src={item.image} width={720} height={450} alt="" loading={index < 3 ? "eager" : "lazy"} decoding="async" />
                <span className="stuffGlare" aria-hidden="true" />
                <span className="stuffKind" data-kind={item.kind}>{item.kind === "free" ? "Free" : "Offer"}</span>
              </span>
              <span className="stuffBody">
                <span className="stuffIndex" aria-hidden="true">{String(items.indexOf(item) + 1).padStart(2, "0")}</span>
                <span className="stuffTitle">
                  <img src={item.logo} width={22} height={22} alt="" />
                  {item.title}
                </span>
                <span className="stuffCategory">{item.category}</span>
                <span className="stuffDescription">{item.description}</span>
                <span className="stuffGo" aria-hidden="true">
                  {item.kind === "free" ? "Get it" : "See the deal"}
                  <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8 8 4M4.5 4H8v3.5" />
                  </svg>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="stuffsEmpty">Nothing here right now. Check back soon.</p>}
    </section>
  );
}
