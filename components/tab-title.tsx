"use client";

import { useEffect } from "react";

export function TabTitle({ awayTitle }: { awayTitle: string }) {
  useEffect(() => {
    let savedTitle: string | undefined;

    function restore() {
      if (savedTitle === undefined) return;
      document.title = savedTitle;
      savedTitle = undefined;
    }

    function sync() {
      if (document.hidden) {
        savedTitle ??= document.title;
        document.title = awayTitle;
      } else {
        restore();
      }
    }

    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
      restore();
    };
  }, [awayTitle]);

  return null;
}
