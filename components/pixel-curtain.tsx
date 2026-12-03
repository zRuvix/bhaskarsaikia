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
    const ratio = Math.min(2, devicePixelRatio || 1);
    surface.width = Math.ceil(document.documentElement.clientWidth * ratio);
    surface.height = Math.ceil(innerHeight * ratio);
    // Work in device pixels with a whole-pixel cell, so every cell edge lands
    // on a pixel boundary and clearing one cell never nicks its neighbours.
    const size = Math.max(1, Math.round(cell * ratio));
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, surface.width, surface.height);

    const columns = Math.ceil(surface.width / size);
    const rows = Math.ceil(surface.height / size);
    // Center the grid so partial cells sit evenly on both edges.
    const offsetX = Math.round((surface.width - columns * size) / 2);
    const offsetY = Math.round((surface.height - rows * size) / 2);
    const count = columns * rows;
    const x0 = new Int32Array(count);
    const y0 = new Int32Array(count);
    const start = new Float32Array(count);
    const gone = new Uint8Array(count);
    let last = 0;
    for (let row = 0, i = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++, i++) {
        x0[i] = offsetX + column * size;
        y0[i] = offsetY + row * size;
        start[i] = waveDelay(origin, (x0[i] + size / 2) / ratio, (y0[i] + size / 2) / ratio) + Math.random() * jitterMs;
        last = Math.max(last, start[i]);
      }
    }
    const total = last + cellMs;

    let frame = 0;
    const began = performance.now() + delay;
    // The solid fill stays on the canvas; each frame only touches the cells
    // the wave is passing through, instead of repainting the whole screen.
    function draw(now: number) {
      const t = now - began;
      if (t > 0) {
        ctx!.beginPath();
        for (let i = 0; i < count; i++) {
          if (gone[i]) continue;
          const p = (t - start[i]) / cellMs;
          if (p <= 0) continue;
          ctx!.clearRect(x0[i], y0[i], size, size);
          if (p >= 1) {
            gone[i] = 1;
            continue;
          }
          const e = ease(p);
          const side = size * (1 - e);
          const inset = (size - side) / 2;
          ctx!.roundRect(x0[i] + inset, y0[i] + inset, side, side, side * .32 * e);
        }
        ctx!.fill();
      }
      if (t >= total) {
        finish.current();
        return;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [origin, delay]);

  return <canvas ref={canvas} className="pixelCurtain" aria-hidden="true" />;
}
