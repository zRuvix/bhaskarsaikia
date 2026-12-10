"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startReveal } from "./reveal";

/** Runs the page's scroll reveal right away, for pages without the intro preloader. */
export function PageReveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return startReveal(root.current);
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}
