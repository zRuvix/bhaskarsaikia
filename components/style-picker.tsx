"use client";
import { siteConfig } from "../config";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Snowfall } from "./snowfall";
import { Starfield } from "./starfield";

export const styles = [
  { id: "default", label: "Default", hint: "Plain and quiet" },
  { id: "cosmic", label: "Cosmic", hint: "Drifting stars" },
  { id: "snow", label: "Snow", hint: "Soft falling flakes" },
] as const;

type Style = (typeof styles)[number]["id"];

const isStyle = (value: unknown): value is Style => styles.some(style => style.id === value);

export function StylePicker() {
  const [style, setStyle] = useState<Style>("default");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLLIElement | null)[]>([]);
  const listId = useId();

  useEffect(() => {
    const saved = document.documentElement.dataset.style;
    if (isStyle(saved)) setStyle(saved);
  }, []);

  // Close on any press outside the picker.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => {
    if (open) options.current[active]?.focus();
  }, [open, active]);

  function show() {
    setActive(Math.max(0, styles.findIndex(item => item.id === style)));
    setOpen(true);
  }

  function choose(next: Style) {
    setStyle(next);
    setOpen(false);
    document.documentElement.dataset.style = next;
    try { localStorage.setItem(siteConfig.theme.styleStorageKey, next); } catch {}
    trigger.current?.focus();
  }

  function onTriggerKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      show();
    }
  }

  function onListKey(event: KeyboardEvent<HTMLUListElement>) {
    const last = styles.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(styles[active].id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const current = styles.find(item => item.id === style)!;

  return (
    <>
      {style === "cosmic" && <Starfield />}
      {style === "snow" && <Snowfall />}
      <div ref={wrapper} className="stylePicker" data-open={open || undefined} data-reveal="rise">
        <button ref={trigger} type="button" className="stylePickerTrigger"
          aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
          aria-label={`Theme: ${current.label}`}
          onClick={() => (open ? setOpen(false) : show())} onKeyDown={onTriggerKey}>
          <span className="styleSwatch" data-swatch={style} aria-hidden="true" />
          <span>{current.label}</span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <ul id={listId} role="listbox" aria-label="Theme" className="stylePickerMenu" tabIndex={-1} onKeyDown={onListKey}>
          {styles.map((item, index) => (
            <li key={item.id} ref={node => { options.current[index] = node; }}
              role="option" aria-selected={item.id === style} tabIndex={-1}
              data-active={index === active || undefined}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(item.id)}>
              <span className="styleSwatch" data-swatch={item.id} aria-hidden="true" />
              <span className="styleOptionText">
                <span>{item.label}</span>
                <small>{item.hint}</small>
              </span>
              <span className="styleOptionMark" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
