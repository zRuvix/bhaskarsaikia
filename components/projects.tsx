"use client";

import { useState } from "react";
import { Grid, List } from "kubai-icons-react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

const projects = [
  { id: "letterform", title: "Letterform study", medium: "Typography", description: "An exploration of Tangerine’s uppercase and lowercase forms." },
  { id: "knot", title: "Knot in motion", medium: "Generative art", description: "A looping trefoil knot built from rings of light and shadow." },
];

export function Projects() {
  const [view, setView] = useState<"list" | "grid">("list");

  function changeView(next: "list" | "grid") {
    if (next !== view) transitionView("layout", () => setView(next));
  }

  return (
      <section aria-labelledby="projects">
        <div className="sectionHeading">
          <h2 id="projects">projects.</h2>
          <div role="group" aria-label="Project layout">
            <IconButton icon={List} aria-label="List view" aria-pressed={view === "list"} onClick={() => changeView("list")} />
            <IconButton icon={Grid} aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => changeView("grid")} />
          </div>
        </div>
        <div className={view === "grid" ? "projects grid" : "projects"}>
          {projects.map(project => (
            <article key={project.id} data-project={project.id}>
              <div className="projectHeading">
                <h3>{project.title}</h3>
                <span>{project.medium}</span>
              </div>
              <p>{project.description}</p>
            </article>
          ))}
        </div>
      </section>
  );
}
