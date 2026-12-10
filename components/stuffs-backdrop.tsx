"use client";

import { useEffect, useRef } from "react";

/** Dot field behind the stuffs page; a soft light follows the pointer across it. */
export function StuffsBackdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || !matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element.style.setProperty("--mx", `${event.clientX}px`);
        element.style.setProperty("--my", `${event.clientY}px`);
        element.dataset.lit = "";
      });
    };
    const leave = () => delete element.dataset.lit;
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="stuffsBackdrop" aria-hidden="true">
      <span className="stuffsDots" />
      <span className="stuffsLight" />
      <span className="stuffsWord">stuffs</span>
    </div>
  );
}
