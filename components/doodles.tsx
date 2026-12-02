"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { DoodleArt } from "./doodle-art";

/*
 * Little hand-drawn characters that wander the empty page margins on wide
 * screens. Placement is random per visit, never beside the left edge of the
 * project list (where the hover preview opens), and they draw themselves in
 * through the page reveal.
 */

let stroke = 0;
const ink = (props: Record<string, string | number>) => (
  <path key={stroke} className="ink" pathLength={1} style={{ "--k": stroke++ % 12 } as CSSProperties} {...props} />
);
const dot = (cx: number, cy: number, r = 3.2) => <circle key={`${cx}-${cy}`} className="dot" cx={cx} cy={cy} r={r} />;
const blush = () => [
  <ellipse key="b1" className="blush" cx="56" cy="72" rx="6" ry="3.5" />,
  <ellipse key="b2" className="blush" cx="98" cy="72" rx="6" ry="3.5" />,
];

// One tall bean outline is the whole character: head and body in a single line.
const body = () => <>
  {ink({ d: "M44 138 C38 96 32 30 74 22 C112 16 116 72 106 138" })}
  {ink({ d: "M44 138 Q75 143 106 138" })}
  {ink({ d: "M62 140 v8" })}{ink({ d: "M88 140 v8" })}
</>;
const eyes = () => [dot(64, 58), dot(88, 58)];

type Kind = { mirror: boolean; draw: () => ReactNode };

const kinds: Record<string, Kind> = {
  wave: {
    mirror: true,
    draw: () => <>
      {body()}{eyes()}{blush()}
      {ink({ d: "M70 70 q6 5 12 0" })}
      {ink({ d: "M40 96 L26 112" })}
      <g className="doodleWave">
        {ink({ d: "M107 94 L126 66" })}
        {ink({ d: "M130 56 q4 2 5 8" })}
        {ink({ d: "M134 46 q7 3 8 11" })}
      </g>
    </>,
  },
  coffee: {
    mirror: true,
    draw: () => <>
      {body()}{blush()}
      {ink({ d: "M58 58 h9" })}{ink({ d: "M84 58 h9" })}
      {ink({ d: "M72 70 q4 -2 8 0" })}
      {ink({ d: "M40 96 L30 114" })}
      {ink({ d: "M107 96 L116 102" })}
      {ink({ d: "M114 94 h16 v13 q0 5 -5 5 h-6 q-5 0 -5 -5 z" })}
      {ink({ d: "M130 98 q6 0 6 4.5 q0 4.5 -6 4.5" })}
      <g className="doodleSteam">
        {ink({ d: "M119 88 q-3 -5 0 -9 q3 -4 0 -9" })}
        {ink({ d: "M126 86 q-3 -5 0 -9 q3 -4 0 -9" })}
      </g>
    </>,
  },
  music: {
    mirror: true,
    draw: () => <>
      <g className="doodleSway">
        {body()}{blush()}
        {ink({ d: "M40 54 Q38 6 74 6 Q112 6 110 54" })}
        {ink({ d: "M33 46 h9 v18 h-9 z" })}{ink({ d: "M108 46 h9 v18 h-9 z" })}
        {ink({ d: "M59 60 q5 -5 10 0" })}{ink({ d: "M83 60 q5 -5 10 0" })}
        {ink({ d: "M69 70 q7 6 14 0" })}
        {ink({ d: "M40 96 L28 112" })}{ink({ d: "M107 96 L120 112" })}
      </g>
      <g className="doodleNotes">
        {ink({ d: "M124 34 v-16 l10 -3 v16" })}{dot(121, 34, 3.4)}{dot(131, 31, 3.4)}
      </g>
    </>,
  },
  sleepy: {
    mirror: true,
    draw: () => <>
      <g className="doodleSway">
        {body()}{blush()}
        {ink({ d: "M58 60 q4 4 9 0" })}{ink({ d: "M84 60 q4 4 9 0" })}
        {ink({ d: "M76 72 a3 3 0 1 1 -.1 0" })}
        {ink({ d: "M40 98 L34 118" })}{ink({ d: "M107 98 L112 118" })}
      </g>
      <g className="doodleZzz">
        {ink({ d: "M112 18 h9 l-9 10 h9" })}
        {ink({ d: "M126 2 h7 l-7 8 h7" })}
      </g>
    </>,
  },
  heart: {
    mirror: false,
    draw: () => <>
      {body()}{eyes()}{blush()}
      {ink({ d: "M70 70 q6 5 12 0" })}
      {ink({ d: "M40 96 L62 106" })}{ink({ d: "M107 96 L88 106" })}
      <g className="doodleHeart">
        <path className="ink fill" pathLength={1} d="M75 120 C61 111 63 97 75 103 C87 97 89 111 75 120 Z" />
      </g>
    </>,
  },
  sign: {
    mirror: false,
    draw: () => <>
      {body()}{eyes()}{blush()}
      {ink({ d: "M70 70 q6 5 12 0" })}
      {ink({ d: "M40 96 L28 112" })}
      <g className="doodleSign">
        {ink({ d: "M107 92 L120 84" })}
        {ink({ d: "M122 88 V30" })}
        {ink({ d: "M98 6 h48 v24 h-48 z" })}
        <text className="dot" x="122" y="23" textAnchor="middle">hi!</text>
      </g>
    </>,
  },
  reader: {
    mirror: false,
    draw: () => <>
      {body()}{blush()}{dot(66, 64)}{dot(86, 64)}
      {ink({ d: "M40 96 L58 106" })}{ink({ d: "M107 96 L92 106" })}
      {ink({ d: "M56 102 l19 -5 l19 5 v20 l-19 -5 l-19 5 z" })}
      <g className="doodlePage">{ink({ d: "M75 97 v20" })}</g>
    </>,
  },
};

const names = Object.keys(kinds);

type Placed = { kind: string; left: number; top: number; size: number; tilt: number; flip: boolean };

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function place(main: HTMLElement, seed: number, pool: string[]): Placed[] {
  const box = main.getBoundingClientRect();
  const free = box.left;
  if (free < 150) return [];
  const size = Math.min(140, free - 24);
  const height = main.scrollHeight;
  // The project hover preview opens into the left margin, above each row.
  const projects = main.querySelector<HTMLElement>(".projects");
  const band = projects ? [projects.offsetTop - 340, projects.offsetTop + projects.offsetHeight + 24] : [0, 0];
  const rand = random(seed);
  const order = [...pool].sort(() => rand() - .5);
  const items: Placed[] = [];
  let side: "left" | "right" = rand() < .5 ? "left" : "right";
  let y = 30 + rand() * 90;
  // A small pool (even a single drawing) repeats to fill a few spots.
  const limit = Math.max(order.length, 5);
  while (y + size < height - 40 && items.length < limit) {
    const blocked = y + size > band[0] && y < band[1];
    const at = side === "left" && blocked ? "right" : side;
    const room = Math.max(0, (free - size) / 2 - 8);
    const center = at === "left" ? -free / 2 : box.width + free / 2;
    // Repeats vary in size so the same figure doesn't read as a stamp.
    const scale = order.length < limit ? .78 + rand() * .3 : 1;
    items.push({
      kind: order[items.length % order.length],
      left: center - (size * scale) / 2 + (rand() - .5) * room,
      top: y,
      size: size * scale,
      tilt: (rand() - .5) * 14,
      flip: at === "right",
    });
    side = at === "left" ? "right" : "left";
    y += 260 + rand() * 280;
  }
  return items;
}

/** `art` lists image files (from public/doodles); without any, the built-in characters draw. */
export function Doodles({ art = [] }: { art?: DoodleArt[] }) {
  const layer = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Placed[]>([]);
  // Where each doodle was dropped, kept across re-layouts.
  const moved = useRef(new Map<number, { x: number; y: number }>());

  /** Drag as if held by the head: the body swings behind the motion, then settles. */
  function grab(event: ReactPointerEvent<HTMLDivElement>, index: number) {
    if (event.button !== 0) return;
    event.preventDefault();
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    element.dataset.dragging = "";
    const from = moved.current.get(index) ?? { x: 0, y: 0 };
    const startX = event.clientX;
    const startY = event.clientY;
    let lastX = event.clientX;
    let lastTime = event.timeStamp;
    let swing = 0;
    let still = 0;
    const move = (pointer: PointerEvent) => {
      const position = { x: from.x + pointer.clientX - startX, y: from.y + pointer.clientY - startY };
      const velocity = (pointer.clientX - lastX) / Math.max(1, pointer.timeStamp - lastTime);
      lastX = pointer.clientX;
      lastTime = pointer.timeStamp;
      swing = swing * .6 + Math.max(-24, Math.min(24, -velocity * 16)) * .4;
      element.style.setProperty("--dx", `${position.x}px`);
      element.style.setProperty("--dy", `${position.y}px`);
      element.style.setProperty("--swing", `${swing.toFixed(2)}deg`);
      moved.current.set(index, position);
      // Hanging still: let the body come back to rest.
      clearTimeout(still);
      still = window.setTimeout(() => { swing = 0; element.style.setProperty("--swing", "0deg"); }, 90);
    };
    const drop = () => {
      clearTimeout(still);
      delete element.dataset.dragging;
      element.style.setProperty("--swing", "0deg");
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", drop);
      element.removeEventListener("pointercancel", drop);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", drop);
    element.addEventListener("pointercancel", drop);
  }

  useEffect(() => {
    const main = layer.current?.parentElement;
    if (!main) return;
    const seed = (Math.random() * 2 ** 32) >>> 0;
    const pool = art.length ? art.map(item => item.src) : names;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setItems(place(main, seed, pool)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [art]);

  return (
    <div ref={layer} className="doodles" aria-hidden="true">
      {items.map((item, index) => {
        const offset = moved.current.get(index);
        const style = {
          left: item.left, top: item.top, width: item.size, "--tilt": `${item.tilt}deg`,
          "--dx": `${offset?.x ?? 0}px`, "--dy": `${offset?.y ?? 0}px`,
        } as CSSProperties;
        const drag = { onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => grab(event, index) };
        if (!(item.kind in kinds)) {
          const ratio = art.find(entry => entry.src === item.kind)?.ratio ?? 1;
          // A mask filled with currentColor, so the line art follows the theme.
          return (
            <div key={index} className="doodle doodleArt" data-reveal="doodle" style={style} {...drag}>
              <span style={{ aspectRatio: ratio, maskImage: `url("${item.kind}")`, WebkitMaskImage: `url("${item.kind}")` }} />
            </div>
          );
        }
        const kind = kinds[item.kind];
        stroke = 0;
        return (
          <div key={index} className="doodle" data-reveal="doodle" data-kind={item.kind}
            style={style} {...drag}>
            <svg viewBox="0 0 150 152" fill="none" stroke="currentColor" strokeWidth="3.4"
              strokeLinecap="round" strokeLinejoin="round">
              <g className="doodleFigure">
                {item.flip && kind.mirror ? <g transform="translate(150 0) scale(-1 1)">{kind.draw()}</g> : kind.draw()}
              </g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
