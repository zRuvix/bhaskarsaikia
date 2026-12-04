"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a[href], button, [role='button'], [role='option'], [role='menuitem'], label, select, summary, .stylePickerMenu li";
const GRABBABLE = ".doodle";
const TEXT_FIELD = "input:not([type='button'],[type='submit'],[type='checkbox'],[type='radio']), textarea, [contenteditable='true']";

export function CustomCursor() {
  const arrowRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canHover = matchMedia("(hover: hover) and (pointer: fine)");
    if (!canHover.matches) return;

    const arrow = arrowRef.current!;
    const layer = layerRef.current!;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    root.classList.add("customCursor");

    const pos = { x: -100, y: -100 };
    const drawn = { x: -100, y: -100 };
    let frame = 0;
    let visible = false;
    let last = performance.now();

    function render(now: number) {
      // Frame-rate independent smoothing: tight enough to stay precise, soft enough to glide.
      const dt = Math.min(now - last, 64);
      last = now;
      const ease = reduced ? 1 : 1 - Math.pow(1 - 0.55, dt / 16.67);
      drawn.x += (pos.x - drawn.x) * ease;
      drawn.y += (pos.y - drawn.y) * ease;
      arrow.style.transform = `translate3d(${drawn.x}px, ${drawn.y}px, 0)`;

      const settled = Math.abs(pos.x - drawn.x) < 0.1 && Math.abs(pos.y - drawn.y) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(render);
    }

    function wake() {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(render);
      }
    }

    function setState(target: EventTarget | null) {
      const el = target instanceof Element ? target : null;
      const state = !el
        ? ""
        : el.closest(GRABBABLE)
          ? "grab"
          : el.closest(TEXT_FIELD)
            ? "text"
            : el.closest(INTERACTIVE)
              ? "hover"
              : "";
      if (layer.dataset.state !== state) layer.dataset.state = state;
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pos.x = event.clientX;
      pos.y = event.clientY;
      if (!visible) {
        visible = true;
        drawn.x = pos.x;
        drawn.y = pos.y;
        layer.dataset.visible = "";
      }
      setState(event.target);
      wake();
    }

    function onLeave() {
      visible = false;
      delete layer.dataset.visible;
    }

    function onDown(event: PointerEvent) {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      layer.dataset.pressed = "";
    }

    function onUp(event: PointerEvent) {
      if (event.pointerType !== "mouse" || layer.dataset.pressed === undefined) return;
      delete layer.dataset.pressed;
      burst(event.clientX, event.clientY);
    }

    function burst(x: number, y: number) {
      const ripple = document.createElement("span");
      ripple.className = "cursorRipple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      layer.append(ripple);
      ripple
        .animate(
          [
            { transform: "translate(-50%, -50%) scale(.3)", opacity: 0.9, borderWidth: "2px" },
            { transform: "translate(-50%, -50%) scale(1)", opacity: 0, borderWidth: "0.5px" },
          ],
          { duration: reduced ? 260 : 520, easing: "cubic-bezier(.16, 1, .3, 1)" },
        )
        .finished.then(() => ripple.remove(), () => ripple.remove());

      if (reduced) return;

      const count = 8;
      const offset = Math.random() * Math.PI;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement("span");
        spark.className = "cursorSpark";
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        layer.append(spark);
        const angle = offset + (i / count) * Math.PI * 2;
        const distance = 18 + Math.random() * 10;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        const deg = (angle * 180) / Math.PI;
        spark
          .animate(
            [
              { transform: `translate(-50%, -50%) rotate(${deg}deg) translateX(4px) scaleX(1)`, opacity: 1 },
              { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${deg}deg) translateX(0) scaleX(.2)`, opacity: 0 },
            ],
            { duration: 460 + Math.random() * 120, easing: "cubic-bezier(.2, .9, .3, 1)" },
          )
          .finished.then(() => spark.remove(), () => spark.remove());
      }
    }

    function onMediaChange() {
      if (!canHover.matches) {
        root.classList.remove("customCursor");
        onLeave();
      } else {
        root.classList.add("customCursor");
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);
    canHover.addEventListener("change", onMediaChange);

    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("customCursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canHover.removeEventListener("change", onMediaChange);
    };
  }, []);

  return (
    <div ref={layerRef} className="cursorLayer" aria-hidden="true">
      <div ref={arrowRef} className="cursorArrow">
        <svg viewBox="0 0 28 28" width="28" height="28">
          <path d="M5.43 3.94 L22.57 10.56 Q25 11.5 22.46 12.08 L15.56 13.65 Q14 14 13.65 15.56 L12.08 22.46 Q11.5 25 10.56 22.57 L3.94 5.43 Q3 3 5.43 3.94 Z" />
        </svg>
      </div>
    </div>
  );
}
