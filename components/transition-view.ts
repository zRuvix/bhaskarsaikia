"use client";

import { flushSync } from "react-dom";

export function transitionView(kind: "theme" | "layout", update: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }

  const root = document.documentElement;
  root.dataset.transition = kind;
  const transition = document.startViewTransition(() => flushSync(update));
  // A quick second click skips this transition; that is expected, not an error.
  transition.ready.catch(() => {});
  const sequence = ++latestTransition;
  void transition.finished.finally(() => {
    if (sequence === latestTransition) delete root.dataset.transition;
  });
}

let latestTransition = 0;
