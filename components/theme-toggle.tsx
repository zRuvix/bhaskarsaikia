"use client";
import { siteConfig } from "../config";

import { Moon, Sun } from "kubai-icons-react";
import { useEffect, useState, type MouseEvent } from "react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

export function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
  }, []);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--switch-origin", `${x}px ${y}px`);
    root.style.setProperty("--switch-radius", `${Math.ceil(radius)}px`);

    transitionView("theme", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      setLight(next === "light");
      try { localStorage.setItem(siteConfig.theme.storageKey, next); } catch {}
    });
  }

  return <IconButton data-reveal="pop" icon={light ? Moon : Sun} onClick={toggle} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} />;
}
