"use client";
import { siteConfig } from "../config";

import { useState, type CSSProperties } from "react";
import { Grid, List } from "kubai-icons-react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

const arrowStrokes = [
  "M171 123 C144 114 82 79 68 55 C50 24 81 19 91 42 C110 85 63 109 42 77 C28 57 25 28 17 10",
  "M171 123 C133 121 83 107 64 85 C42 59 70 37 85 56 C104 83 72 104 45 79 C25 61 16 33 17 10",
  "M171 123 C132 119 81 114 52 90 C31 73 15 46 17 10",
];

export function Projects() {
  const [view, setView] = useState<"list" | "grid">(siteConfig.projectSection.defaultView);

  function changeView(next: "list" | "grid") {
    if (next !== view) transitionView("layout", () => setView(next));
  }

  return (
      <section aria-labelledby="projects">
        <div className="sectionHeading">
          <h2 id="projects" data-reveal="ink">{siteConfig.projectSection.heading}</h2>
          <div role="group" aria-label="Project layout" data-reveal="rise">
            <IconButton icon={List} aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")} />
            <IconButton icon={Grid} aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")} />
          </div>
        </div>
        <div className={view === "grid" ? "projects grid" : "projects"}>
          {siteConfig.projects.map((project, index) => (
            <article key={project.id} data-reveal="line" style={{ "--project-transition": `project-${index}` } as CSSProperties}>
              <div className="projectHeading">
                <h3>
                  <a className="projectLink" href={project.url} data-kubai-trigger="">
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
      </section>
  );
}
