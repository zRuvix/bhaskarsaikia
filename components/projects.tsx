"use client";
import { siteConfig } from "../config";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Grid, List } from "kubai-icons-react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

const arrowStrokes = [
  "M171 123 C144 114 82 79 68 55 C50 24 81 19 91 42 C110 85 63 109 42 77 C28 57 25 28 17 10",
  "M171 123 C133 121 83 107 64 85 C42 59 70 37 85 56 C104 83 72 104 45 79 C25 61 16 33 17 10",
  "M171 123 C132 119 81 114 52 90 C31 73 15 46 17 10",
];

const { projects, projectSection } = siteConfig;
const ease = "cubic-bezier(.2, .8, .25, 1)";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Projects() {
  const [view, setView] = useState<"list" | "grid">(projectSection.defaultView);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const fromHeight = useRef<number | null>(null);
  const hidden = Math.max(0, projects.length - projectSection.initialCount);
  const shown = expanded ? projects : projects.slice(0, projectSection.initialCount);

  // Ease the list between its old and new height; new cards rise in through the page's reveal.
  useLayoutEffect(() => {
    const element = list.current;
    const from = fromHeight.current;
    fromHeight.current = null;
    if (!element || from === null || reducedMotion()) return;
    const to = element.offsetHeight;
    if (from === to) return;
    element.style.overflow = "clip";
    const resize = element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: Math.min(620, 260 + Math.abs(to - from) * .35),
      easing: ease,
    });
    resize.onfinish = resize.oncancel = () => { element.style.overflow = ""; };
    return () => resize.cancel();
  }, [expanded]);

  async function toggle() {
    const element = list.current;
    if (!element || busy) return;
    fromHeight.current = element.offsetHeight;
    if (!expanded) {
      setExpanded(true);
      return;
    }
    // Leaving cards fold away last-first, then the list closes up behind them.
    if (!reducedMotion()) {
      setBusy(true);
      const leaving = [...element.querySelectorAll<HTMLElement>("[data-extra]")].reverse();
      await Promise.all(leaving.map((card, index) => card.animate([
        { opacity: 1, transform: "none", filter: "blur(0)" },
        { opacity: 0, transform: "translateY(12px)", filter: "blur(5px)" },
      ], { duration: 240, delay: index * 45, easing: "cubic-bezier(.4, 0, .7, .2)", fill: "forwards" }).finished.catch(() => {})));
      setBusy(false);
      fromHeight.current = element.offsetHeight;
    }
    setExpanded(false);
    const top = section.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) section.current?.scrollIntoView({ behavior: reducedMotion() ? "instant" : "smooth", block: "start" });
  }

  function changeView(next: "list" | "grid") {
    if (next !== view) transitionView("layout", () => setView(next));
  }

  return (
      <section ref={section} aria-labelledby="projects">
        <div className="sectionHeading">
          <h2 id="projects" data-reveal="ink">{siteConfig.projectSection.heading}</h2>
          <div role="group" aria-label="Project layout" data-reveal="rise">
            <IconButton icon={List} aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")} />
            <IconButton icon={Grid} aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")} />
          </div>
        </div>
        <div ref={list} id="project-list" className={view === "grid" ? "projects grid" : "projects"}>
          {shown.map((project, index) => (
            <article key={project.id} data-reveal="line" data-extra={index >= projectSection.initialCount ? "" : undefined} style={{ "--project-transition": `project-${index}` } as CSSProperties}>
              <div className="projectHeading">
                <h3>
                  <a className="projectLink" href={project.url} target="_blank" rel="noreferrer" data-kubai-trigger="">
                    <img className="projectLogo" src={project.logo} width={24} height={24} alt="" />
                    {project.title}
                  </a>
                </h3>
                <span>{project.medium}</span>
              </div>
              <p>{project.description}</p>
              <div className="projectCallout" aria-hidden="true">
                <svg viewBox="0 0 180 132" fill="none" stroke="currentColor"
                  strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path pathLength="1" d={arrowStrokes[index % arrowStrokes.length]} />
                  <path pathLength="1" d="M5 39 Q13 24 17 10 Q26 21 40 29" />
                </svg>
                <img className="projectPreview" src={project.preview} width={720} height={450}
                  alt="" loading="lazy" decoding="async" />
              </div>
            </article>
          ))}
        </div>
        {hidden > 0 && (
          <button type="button" className="projectsMore" aria-expanded={expanded} aria-controls="project-list"
            onClick={toggle} disabled={busy} data-reveal="rise">
            <span>{expanded ? "Show less" : `Show all ${projects.length}`}</span>
            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4.5 6 7.5 9 4.5" />
            </svg>
          </button>
        )}
      </section>
  );
}
