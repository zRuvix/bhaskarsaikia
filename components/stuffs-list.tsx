"use client";
import { siteConfig, type StuffItem } from "../config";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import ArrowUpRightCircle from "reicon-react/icons/ArrowUpRightCircle";
import Category from "reicon-react/icons/Category";
import Clock from "reicon-react/icons/Clock";
import Copy from "reicon-react/icons/Copy";
import CopySuccess from "reicon-react/icons/CopySuccess";
import Gift from "reicon-react/icons/Gift";
import RowVertical from "reicon-react/icons/RowVertical";
import TicketDiscount from "reicon-react/icons/TicketDiscount";
import TicketExpired from "reicon-react/icons/TicketExpired";
import Verify from "reicon-react/icons/Verify";
import { transitionView } from "./transition-view";

const { items } = siteConfig.stuffs;
const filters = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "offer", label: "Offers" },
] as const;

type Filter = (typeof filters)[number]["id"];
type View = "grid" | "list";

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDay = (value: string) => day.format(new Date(`${value}T00:00:00Z`));

/** Expired when marked so or past its end date; working only when you've confirmed it. */
function offerState(item: StuffItem) {
  const today = new Date().toISOString().slice(0, 10);
  if (item.status === "expired" || (item.expires && item.expires < today)) return "expired";
  return item.status === "working" ? "working" : "unchecked";
}

function OfferMarks({ item }: { item: StuffItem }) {
  const state = offerState(item);
  const marks = [
    state === "working" && <span key="state" className="stuffMark" data-state="working">
      <Verify weight="Filled" size={14} aria-hidden="true" />
      Working
    </span>,
    state === "expired" && <span key="state" className="stuffMark" data-state="expired">
      <TicketExpired weight="Filled" size={14} aria-hidden="true" />
      Expired
    </span>,
    item.checked && state !== "expired" && <span key="checked">Checked {formatDay(item.checked)}</span>,
    item.expires && state !== "expired" && <span key="ends" className="stuffMarkIcon">
      <Clock weight="Filled" size={13} aria-hidden="true" />
      Ends {formatDay(item.expires)}
    </span>,
  ].filter(Boolean);
  return marks.length ? <span className="stuffMarks">{marks}</span> : null;
}

function CopyCode({ code, disabled }: { code: string; disabled?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Older browsers or a blocked clipboard: copy through a hidden field.
      const field = document.createElement("textarea");
      field.value = code;
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;opacity:0";
      document.body.append(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      if (!ok) return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button type="button" className="stuffCode" onClick={copy} disabled={disabled}
      aria-label={disabled ? `Code ${code}, expired` : `Copy code ${code}`}>
      <code>{code}</code>
      <span aria-live="polite">
        {copied ? <CopySuccess weight="Filled" size={14} aria-hidden="true" /> : <Copy weight="Filled" size={14} aria-hidden="true" />}
        {disabled ? "Expired" : copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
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
          <button type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")}>
            <Category weight="Filled" size={20} aria-hidden="true" />
          </button>
          <button type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")}>
            <RowVertical weight="Filled" size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="stuffsGrid" data-view={view}>
        {shown.map(item => (
          <li key={item.id} data-reveal="rise" style={{ "--stuff-transition": `stuff-${item.id}` } as CSSProperties}>
            <div className="stuffCard" data-state={offerState(item)}>
              <span className="stuffFrame">
                {item.image
                  ? <img src={item.image} width={720} height={450} alt="" loading="lazy" decoding="async" />
                  : <span className="stuffCover" aria-hidden="true">{item.cover ?? item.title}</span>}
                <span className="stuffKind" data-kind={item.kind}>
                  {item.kind === "free"
                    ? <Gift weight="Filled" size={13} aria-hidden="true" />
                    : <TicketDiscount weight="Filled" size={13} aria-hidden="true" />}
                  {item.kind === "free" ? "Free" : "Offer"}
                </span>
              </span>
              <span className="stuffBody">
                <a className="stuffTitle" href={item.url} target="_blank" rel="noreferrer">
                  {item.logo && <img src={item.logo} width={22} height={22} alt="" />}
                  {item.title}
                </a>
                <span className="stuffCategory">{item.category}</span>
                <span className="stuffDescription">{item.description}</span>
                <OfferMarks item={item} />
                {item.code && <CopyCode code={item.code} disabled={offerState(item) === "expired"} />}
                {item.note && <small className="stuffNote">{item.note}</small>}
                <span className="stuffGo" aria-hidden="true">
                  {item.kind === "free" ? "Get it" : "See the deal"}
                  <ArrowUpRightCircle weight="Filled" size={16} />
                </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="stuffsEmpty">Nothing in this filter right now.</p>}
    </section>
  );
}
