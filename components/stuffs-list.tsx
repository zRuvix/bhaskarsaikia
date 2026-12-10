"use client";
import { siteConfig } from "../config";

import { useState, type CSSProperties, type PointerEvent } from "react";
import { Grid, List } from "kubai-icons-react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

const { items } = siteConfig.stuffs;
const filters = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "offer", label: "Offers" },
] as const;

type Filter = (typeof filters)[number]["id"];
type View = "grid" | "list";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches;

/** Tilt a grid card toward the pointer. */
function tilt(event: PointerEvent<HTMLElement>) {
  if (calm()) return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--rx", `${(.5 - (event.clientY - box.top) / box.height) * 6}deg`);
  card.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - .5) * 8}deg`);
}

function settle(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

export function StuffsList() {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("grid");
  const shown = filter === "all" ? items : items.filter(item => item.kind === filter);
  const count = (id: Filter) => id === "all" ? items.length : items.filter(item => item.kind === id).length;

  function choose(next: Filter) {
    if (next !== filter) transitionView("layout", () => setFilter(next));
  }

  function changeView(next: View) {
    if (next !== view) transitionView("layout", () => setView(next));
  }

  if (items.length === 0) {
    return (
      <section className="stuffsShowcase" aria-label="Stuffs">
        <p className="stuffsEmpty" data-reveal="rise">Nothing here yet. Good stuff is on the way.</p>
      </section>
    );
  }

  return (
    <section className="stuffsShowcase" aria-label="Stuffs">
      <div className="stuffsToolbar" data-reveal="rise">
        <div role="group" aria-label="Filter stuffs" className="stuffsFilters">
          {filters.map(item => (
            <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
              {item.label}
              <small>{count(item.id)}</small>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Layout">
          <IconButton icon={Grid} aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")} />
          <IconButton icon={List} aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")} />
        </div>
      </div>

      <ul className="stuffsGrid" data-view={view}>
        {shown.map(item => (
          <li key={item.id} data-reveal="rise" style={{ "--stuff-transition": `stuff-${item.id}` } as CSSProperties}>
            <a className="stuffCard" href={item.url} target="_blank" rel="noreferrer"
              onPointerMove={view === "grid" ? tilt : undefined} onPointerLeave={settle}>
              <span className="stuffFrame">
                <img src={item.image} width={720} height={450} alt="" loading="lazy" decoding="async" />
                <span className="stuffKind" data-kind={item.kind}>{item.kind === "free" ? "Free" : "Offer"}</span>
              </span>
              <span className="stuffBody">
                <span className="stuffTitle">
                  {item.logo && <img src={item.logo} width={22} height={22} alt="" />}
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
      {shown.length === 0 && <p className="stuffsEmpty">Nothing in this filter right now.</p>}
    </section>
  );
}
