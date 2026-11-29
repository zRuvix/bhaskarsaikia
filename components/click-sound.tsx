"use client";

import { useEffect } from "react";

export function ClickSound({ volume }: { volume: number }) {
  useEffect(() => {
    if (volume <= 0) return;
    const tap = new Audio("/key-tap.wav");
    tap.volume = Math.min(volume, 1);

    function tick(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const control = event.target.closest("button, a[href]");
      if (!control || control.matches(":disabled, [aria-disabled='true']")) return;

      tap.currentTime = 0;
      void tap.play().catch(() => {});
    }

    document.addEventListener("click", tick, true);
    return () => {
      document.removeEventListener("click", tick, true);
      tap.pause();
    };
  }, [volume]);

  return null;
}
