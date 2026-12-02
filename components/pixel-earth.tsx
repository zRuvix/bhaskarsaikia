"use client";

import { useEffect, useRef } from "react";

// Equirectangular surface shaded from Natural Earth's public-domain land outlines.
const columns = 176;
const rows = 37;
const pitch = 6;

export function PixelEarth() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) return;
    const buffer = document.createElement("canvas");
    buffer.width = columns;
    buffer.height = rows;
    const raster = buffer.getContext("2d")!;
    const frame = raster.createImageData(columns, rows);
    const tile = document.createElement("canvas");
    tile.width = tile.height = pitch;
    const tileCtx = tile.getContext("2d")!;
    tileCtx.roundRect(0.5, 0.5, pitch - 1, pitch - 1, 1.4);
    tileCtx.fill();
    const mask = ctx.createPattern(tile, "repeat")!;

    // Project the visible cap once. Rotation only shifts the sampled longitude.
    const radius = columns * .86;
    const tilt = -.65;
    const pixels = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const nx = (x + .5 - columns / 2) / radius;
        const ny = (radius + 7 - y - .5) / radius;
        const depth = 1 - nx * nx - ny * ny;
        if (depth < 0) continue;
        const nz = Math.sqrt(depth);
        const latitude = Math.asin(ny * Math.cos(tilt) + nz * Math.sin(tilt));
        const longitude = Math.atan2(nx, nz * Math.cos(tilt) - ny * Math.sin(tilt));
        pixels.push({ index: (y * columns + x) * 4, u: .5 + longitude / (2 * Math.PI),
          v: .5 - latitude / Math.PI, light: .46 + .54 * ny - .12 * nx,
          rim: 110 * Math.exp(-nz * 12),
          // Materialize from the middle of the horizon outward, with grain.
          seed: Math.min(1, Math.abs(nx) * 1.1) * .62 + Math.random() * .38 });
      }
    }

    let texture: ImageData | undefined;
    let visible = false;
    let timer = 0;
    let angle = .17;
    let last = 0;
    let frameRequest = 0;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const settleMs = 1200;
    // Hidden until the page reveal reaches the footer.
    let born = motion.matches ? -Infinity : Infinity;
    const materializing = (now: number) => Number.isFinite(born) && now < born + settleMs;

    function draw(now = performance.now()) {
      if (!texture || !surface || !ctx) return;
      const progress = (now - born) / settleMs * 1.15;
      for (const p of pixels) {
        const edge = progress - p.seed;
        if (edge < 0) {
          frame.data[p.index + 3] = 0;
          continue;
        }
        const x = Math.floor(((p.u + angle) % 1) * texture.width);
        const y = Math.min(texture.height - 1, Math.floor(p.v * texture.height));
        // Freshly lit pixels flash once before settling to their shade.
        const value = texture.data[(y * texture.width + x) * 4] * p.light + p.rim + (edge < .09 ? 150 * (1 - edge / .09) : 0);
        frame.data[p.index] = frame.data[p.index + 1] = frame.data[p.index + 2] = value;
        frame.data[p.index + 3] = 255;
      }
      raster.putImageData(frame, 0, 0);
      ctx.clearRect(0, 0, surface.width, surface.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buffer, 0, 0, surface.width, surface.height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, surface.width, surface.height);
      ctx.globalCompositeOperation = "source-over";
    }

    function sync() {
      clearInterval(timer);
      cancelAnimationFrame(frameRequest);
      if (!visible || !texture || document.hidden) return;
      draw();
      last = performance.now();
      if (materializing(last)) {
        const loop = (now: number) => {
          if (!motion.matches) angle = (angle + (now - last) / 180000) % 1;
          last = now;
          draw(now);
          if (materializing(now)) frameRequest = requestAnimationFrame(loop);
          else sync();
        };
        frameRequest = requestAnimationFrame(loop);
        return;
      }
      if (motion.matches) return;
      timer = window.setInterval(() => {
        const now = performance.now();
        angle = (angle + (now - last) / 180000) % 1;
        last = now;
        draw();
      }, 65);
    }

    const holder = figure.current;
    function reveal(event: Event) {
      const delay = (event as CustomEvent<{ delay?: number }>).detail?.delay ?? 0;
      if (!Number.isFinite(born)) born = performance.now() + Math.max(0, delay);
      sync();
    }
    holder?.addEventListener("reveal", reveal);

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(surface);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    const img = new Image();
    img.onload = () => {
      const map = document.createElement("canvas");
      map.width = img.width;
      map.height = img.height;
      const reader = map.getContext("2d")!;
      reader.drawImage(img, 0, 0);
      texture = reader.getImageData(0, 0, img.width, img.height);
      sync();
    };
    img.src = "/earth-surface.webp";
    return () => {
      img.onload = null;
      clearInterval(timer);
      cancelAnimationFrame(frameRequest);
      holder?.removeEventListener("reveal", reveal);
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <figure ref={figure} className="pixelEarth" data-reveal="earth">
    <canvas ref={canvas} width={columns * pitch} height={rows * pitch} role="img"
      aria-label="Earth’s curved horizon seen from orbit, drawn in monochrome pixels." />
  </figure>;
}
