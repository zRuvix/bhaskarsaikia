"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; phase: number };

// Travel direction: from the top-right corner towards the bottom-left.
const angle = (148 * Math.PI) / 180;
const dirX = Math.cos(angle);
const dirY = Math.sin(angle);

const baseSpeed = 22; // px per second for the nearest stars
const trailLength = 70; // px for the nearest stars

/** A slow drifting starfield with fading trails, drawn in the theme's ink (white on dark, black on light). */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let ink = "255,255,255";
    let frame = 0;
    let last = 0;

    const readInk = () => { ink = root.dataset.theme === "light" ? "0,0,0" : "255,255,255"; };

    // Depth skews towards far (small, slow) stars so the sky feels deep.
    const makeStar = (x: number, y: number): Star => ({ x, y, z: 0.2 + Math.random() ** 2.2 * 0.8, phase: Math.random() * Math.PI * 2 });

    // Re-enter along the top or right edge, weighted by edge length.
    function respawn(star: Star) {
      const margin = trailLength;
      if (Math.random() < width / (width + height)) {
        star.x = Math.random() * (width + margin);
        star.y = -margin * Math.random();
      } else {
        star.x = width + margin * Math.random();
        star.y = Math.random() * height;
      }
      star.z = 0.2 + Math.random() ** 2.2 * 0.8;
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = innerWidth;
      height = innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(240, Math.round((width * height) / 7000));
      stars = Array.from({ length: count }, (_, i) => stars[i] ?? makeStar(Math.random() * width, Math.random() * height));
      for (const star of stars) {
        if (star.x > width + trailLength || star.y > height + trailLength) {
          star.x = Math.random() * width;
          star.y = Math.random() * height;
        }
      }
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, width, height);
      ctx!.lineCap = "round";
      for (const star of stars) {
        const twinkle = 0.75 + 0.25 * Math.sin(time / 900 + star.phase);
        const alpha = (0.25 + star.z * 0.75) * twinkle;
        const size = 0.5 + star.z * 1.3;
        const length = trailLength * star.z * star.z;

        if (length > 4) {
          const tailX = star.x - dirX * length;
          const tailY = star.y - dirY * length;
          const gradient = ctx!.createLinearGradient(star.x, star.y, tailX, tailY);
          gradient.addColorStop(0, `rgba(${ink},${alpha * 0.55})`);
          gradient.addColorStop(1, `rgba(${ink},0)`);
          ctx!.strokeStyle = gradient;
          ctx!.lineWidth = size * 0.9;
          ctx!.beginPath();
          ctx!.moveTo(star.x, star.y);
          ctx!.lineTo(tailX, tailY);
          ctx!.stroke();
        }

        ctx!.fillStyle = `rgba(${ink},${alpha})`;
        ctx!.beginPath();
        ctx!.arc(star.x, star.y, size, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function tick(time: number) {
      // Clamp the step so returning to a background tab doesn't teleport stars.
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      for (const star of stars) {
        const speed = baseSpeed * star.z * star.z + 3;
        star.x += dirX * speed * dt;
        star.y += dirY * speed * dt;
        if (star.x < -trailLength || star.y > height + trailLength) respawn(star);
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
    addEventListener("resize", onResize);
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      themeWatch.disconnect();
      removeEventListener("resize", onResize);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
