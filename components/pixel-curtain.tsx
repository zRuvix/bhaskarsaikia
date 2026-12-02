"use client";

import { useLayoutEffect, useRef } from "react";

export type Point = { x: number; y: number };

const cell = 26;
const spreadMs = 760;
const cellMs = 460;
const jitterMs = 120;

/** When the dissolve wave reaches viewport point (x, y), in ms after it starts. */
export function waveDelay(origin: Point, x: number, y: number) {
  const far = Math.hypot(
    Math.max(origin.x, innerWidth - origin.x),
    Math.max(origin.y, innerHeight - origin.y),
  );
  return (Math.hypot(x - origin.x, y - origin.y) / far) * spreadMs;
}

const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The intro curtain, drawn as a field of pixels that shrink away in a wave
 * from `origin` (where the portrait lands), echoing the pixel earth below.
 */
export function PixelCurtain({ origin, delay, onDone }: { origin: Point; delay: number; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const finish = useRef(onDone);
  finish.current = onDone;

  useLayoutEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) {
      finish.current();
      return;
    }
    const width = document.documentElement.clientWidth;
    const height = innerHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    surface.width = Math.ceil(width * ratio);
    surface.height = Math.ceil(height * ratio);
    ctx.scale(ratio, ratio);
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;

    const columns = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    // Center the grid so partial cells sit evenly on both edges.
    const offsetX = (width - columns * cell) / 2;
    const offsetY = (height - rows * cell) / 2;
    const count = columns * rows;
    const cx = new Float32Array(count);
    const cy = new Float32Array(count);
    const start = new Float32Array(count);
    let last = 0;
    for (let row = 0, i = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++, i++) {
        cx[i] = offsetX + (column + .5) * cell;
        cy[i] = offsetY + (row + .5) * cell;
        start[i] = waveDelay(origin, cx[i], cy[i]) + Math.random() * jitterMs;
        last = Math.max(last, start[i]);
      }
    }
    const total = last + cellMs;

    let frame = 0;
    const began = performance.now() + delay;
    function draw(now: number) {
      const t = now - began;
      ctx!.clearRect(0, 0, width, height);
      if (t <= 0) {
        ctx!.fillRect(0, 0, width, height);
      } else {
        ctx!.beginPath();
        for (let i = 0; i < count; i++) {
          const p = (t - start[i]) / cellMs;
          if (p >= 1) continue;
          if (p <= 0) {
            // Overdraw by a hair so untouched neighbours never show seams.
            ctx!.rect(cx[i] - cell / 2 - .5, cy[i] - cell / 2 - .5, cell + 1, cell + 1);
            continue;
          }
          const e = ease(p);
          const size = (cell + 1) * (1 - e);
          ctx!.roundRect(cx[i] - size / 2, cy[i] - size / 2, size, size, size * .32 * e);
        }
        ctx!.fill();
      }
      if (t >= total) {
        finish.current();
        return;
      }
      frame = requestAnimationFrame(draw);
    }
    draw(performance.now());
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [origin, delay]);

  return <canvas ref={canvas} className="pixelCurtain" aria-hidden="true" />;
}
