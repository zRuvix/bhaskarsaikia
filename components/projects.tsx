"use client";
import { siteConfig } from "../config";

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Grid, List } from "kubai-icons-react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

export function Projects() {
  const [view, setView] = useState<"list" | "grid">(siteConfig.projectSection.defaultView);

  function changeView(next: "list" | "grid") {
    if (next !== view) transitionView("layout", () => setView(next));
  }

  return (
      <section aria-labelledby="projects">
        <div className="sectionHeading">
          <h2 id="projects">{siteConfig.projectSection.heading}</h2>
          <div role="group" aria-label="Project layout">
            <IconButton icon={List} aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")} />
            <IconButton icon={Grid} aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")} />
          </div>
        </div>
        <div className={view === "grid" ? "projects grid" : "projects"}>
          {siteConfig.projects.map((project, index) => (
            <article key={project.id} style={{ "--project-transition": `project-${index}` } as CSSProperties}>
              <div className="projectHeading">
                <h3>
                  <a className="projectLink" href={project.url} data-kubai-trigger="">
                    <img className="projectLogo" src={project.logo} width={24} height={24} alt="" />
                    {project.title}
                    <ArrowUpRight {...siteConfig.icons} size={15} trigger="parent" />
                  </a>
                </h3>
                <span>{project.medium}</span>
              </div>
              <p>{project.description}</p>
            </article>
          ))}
        </div>
      </section>
  );
}
