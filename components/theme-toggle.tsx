"use client";
import { siteConfig } from "../config";

import { Monitor, Moon, Sun } from "kubai-icons-react";
import { useEffect, useState, type MouseEvent } from "react";
import { IconButton } from "./icon-button";
import { transitionView } from "./transition-view";

type Mode = "system" | "light" | "dark";

const order: Mode[] = ["system", "light", "dark"];
const icons = { system: Monitor, light: Sun, dark: Moon };
const lightQuery = "(prefers-color-scheme: light)";

function resolve(mode: Mode) {
  return mode === "system" ? (matchMedia(lightQuery).matches ? "light" : "dark") : mode;
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    const saved = document.documentElement.dataset.themeMode;
    setMode(saved === "light" || saved === "dark" ? saved : "system");
  }, []);

  // While following the system, track OS theme changes live.
  useEffect(() => {
    if (mode !== "system") return;
    const query = matchMedia(lightQuery);
    const sync = () => { document.documentElement.dataset.theme = resolve("system"); };
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [mode]);

  function cycle(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const next = order[(order.indexOf(mode) + 1) % order.length];
    const theme = resolve(next);
    const apply = () => {
      root.dataset.themeMode = next;
      root.dataset.theme = theme;
      setMode(next);
      try { localStorage.setItem(siteConfig.theme.storageKey, next); } catch {}
    };

    // Same colours either side (e.g. dark → system on a dark OS): just swap the icon.
    if (root.dataset.theme === theme) {
      apply();
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--switch-origin", `${x}px ${y}px`);
    root.style.setProperty("--switch-radius", `${Math.ceil(radius)}px`);
    transitionView("theme", apply);
  }

  const upcoming = order[(order.indexOf(mode) + 1) % order.length];
  return <IconButton data-reveal="pop" icon={icons[mode]} onClick={cycle}
    title={`Theme: ${mode}`}
    aria-label={`Theme: ${mode}. Switch to ${upcoming} theme`} />;
}
