"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; z: number; phase: number; sway: number; pushX: number; pushY: number };

const wind = 6; // px per second, a light breeze to the right
const pointerRadius = 110;

/** Soft snow drifting down with a gentle sway, in the theme's ink. Flakes ease away from the pointer. */
export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let ink = "255,255,255";
    let frame = 0;
    let last = 0;
    const pointer = { x: -1e4, y: -1e4 };

    const readInk = () => { ink = root.dataset.theme === "light" ? "0,0,0" : "255,255,255"; };

    const makeFlake = (y: number): Flake => ({
      x: Math.random() * width,
      y,
      z: 0.15 + Math.random() ** 1.8 * 0.85,
      phase: Math.random() * Math.PI * 2,
      sway: 0.4 + Math.random() * 0.8,
      pushX: 0,
      pushY: 0,
    });

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = innerWidth;
      height = innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(200, Math.round((width * height) / 9000));
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? makeFlake(Math.random() * height));
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        const radius = 0.7 + flake.z * 2.4;
        const alpha = 0.2 + flake.z * 0.6;
        const x = flake.x + Math.sin(time / 1000 * flake.sway + flake.phase) * 14 * flake.z + flake.pushX;
        const y = flake.y + flake.pushY;
        // Near flakes are soft-edged, far ones are crisp specks.
        const glow = ctx!.createRadialGradient(x, y, 0, x, y, radius * 1.8);
        glow.addColorStop(0, `rgba(${ink},${alpha})`);
        glow.addColorStop(0.45, `rgba(${ink},${alpha * 0.85})`);
        glow.addColorStop(1, `rgba(${ink},0)`);
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(x, y, radius * 1.8, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function tick(time: number) {
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      for (const flake of flakes) {
        flake.y += (10 + flake.z * 38) * dt;
        flake.x += wind * flake.z * dt;

        // Ease away from the pointer, then settle back.
        const dx = flake.x + flake.pushX - pointer.x;
        const dy = flake.y + flake.pushY - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < pointerRadius && distance > 0.1) {
          const force = (1 - distance / pointerRadius) * 90 * dt;
          flake.pushX += (dx / distance) * force;
          flake.pushY += (dy / distance) * force;
        }
        flake.pushX *= 1 - Math.min(1, 1.6 * dt);
        flake.pushY *= 1 - Math.min(1, 1.6 * dt);

        if (flake.y > height + 10) Object.assign(flake, makeFlake(-10));
        if (flake.x > width + 20) flake.x -= width + 40;
      }
      draw(time);
      frame = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frame);
      last = 0;
      if (reduced.matches) draw(0);
      else frame = requestAnimationFrame(tick);
    }

    readInk();
    resize();
    start();

    const themeWatch = new MutationObserver(() => { readInk(); if (reduced.matches) draw(0); });
    themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const onResize = () => { resize(); if (reduced.matches) draw(0); };
    const onPointer = (event: PointerEvent) => { pointer.x = event.clientX; pointer.y = event.clientY; };
    const onLeave = () => { pointer.x = pointer.y = -1e4; };
    addEventListener("resize", onResize);
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      themeWatch.disconnect();
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
