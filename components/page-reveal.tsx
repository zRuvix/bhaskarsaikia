"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startReveal } from "./reveal";

/** Runs the page's scroll reveal right away, for pages without the intro preloader. */
export function PageReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return startReveal(root.current);
  }, []);
  return <div ref={root}>{children}</div>;
}
