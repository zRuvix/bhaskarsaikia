"use client";
import { siteConfig } from "../config";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const { intro, myInfo } = siteConfig;
const { greetings } = intro;
type Phase = "pending" | "greetings" | "identity" | "flight" | "done" | "skip";
export function ProfileMark({ name = false }: { name?: boolean }) {
  return (
    <span className={name ? "profileWord" : "profileAvatar"} aria-hidden={name ? undefined : true}>
      {name ? myInfo.name : <img src={myInfo.avatar} width={60} height={60} alt="" />}
    </span>
  );
}

export function Preloader({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("pending");
  const [index, setIndex] = useState(0);
  const content = useRef<HTMLDivElement>(null);
  const origin = useRef({ x: 0, y: 0 });
  const decided = useRef(false);
  const locked = phase !== "done" && phase !== "skip";

  useLayoutEffect(() => {
    if (decided.current) return;
    decided.current = true;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setPhase(matchMedia("(prefers-reduced-motion: reduce)").matches ? "skip" : greetings.length ? "greetings" : "identity");
  }, []);

  useLayoutEffect(() => {
    if (!locked) return;
    document.documentElement.classList.add("introLocked");
    return () => document.documentElement.classList.remove("introLocked");
  }, [locked]);

  useEffect(() => {
    if (phase !== "greetings") return;
    let cancelled = false;
    const cycle = window.setInterval(() => setIndex(i => (i + 1) % greetings.length), intro.greetingMs);
    let minimumTimer: number;
    let capTimer: number;
    const minimum = new Promise<void>(resolve => { minimumTimer = window.setTimeout(resolve, greetings.length * intro.greetingMs); });
    const cap = new Promise<void>(resolve => { capTimer = window.setTimeout(resolve, intro.preloadTimeoutMs); });
    const portrait = new Image();
    portrait.src = myInfo.avatar;
    const assets = Promise.allSettled([
      portrait.decode(),
      document.fonts.load('400 26px "Nunito"'),
      document.fonts.load('700 58px "Tangerine"'),
      document.fonts.load('400 13px "Istok Web"'),
    ]);
    Promise.all([minimum, Promise.race([assets, cap])]).then(() => {
      if (!cancelled) setPhase("identity");
    });
    return () => {
      cancelled = true;
      clearInterval(cycle);
      clearTimeout(minimumTimer);
      clearTimeout(capTimer);
    };
  }, [phase]);

  useLayoutEffect(() => {
    if (phase !== "identity") return;
    const header = content.current?.querySelector("header");
    const portrait = header?.querySelector(".profileAvatar");
    const name = header?.querySelector(".profileWord");
    if (!header || !portrait || !name) return;
    function center() {
      if (!header || !portrait || !name) return;
      const photo = portrait.getBoundingClientRect();
      const word = name.getBoundingClientRect();
      const current = new DOMMatrix(getComputedStyle(header).transform);
      const x = current.m41 + (document.documentElement.clientWidth - photo.left - word.right) / 2;
      const y = current.m42 + (innerHeight - photo.top - photo.bottom) / 2;
      origin.current = { x, y };
      header.style.setProperty("--travel-x", `${x}px`);
      header.style.setProperty("--travel-y", `${y}px`);
    }
    center();
    const observer = new ResizeObserver(center);
    observer.observe(header);
    observer.observe(name);
    window.addEventListener("resize", center);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", center);
    };
  }, [phase]);

  useLayoutEffect(() => {
    const header = content.current?.querySelector("header");
    if (phase !== "flight" || !header) return;
    const { x, y } = origin.current;
    // Relative to the resting header: the center is (x, y), the landing is (0, 0).
    // Sample one quadratic Bézier, then ease its entire duration once.
    const controlY = -Math.min(42, Math.abs(y) * 0.14);
    const path = Array.from({ length: 61 }, (_, index) => {
      const t = index / 60;
      const u = 1 - t;
      const dx = x * u * (u + 2 * t);
      const dy = y * u * u + 2 * u * t * controlY;
      return { transform: `translate3d(${dx}px, ${dy}px, 0)` };
    });
    const flight = header.animate(path, {
      duration: intro.flightMs,
      easing: "cubic-bezier(.35, 0, .22, 1)",
    });
    return () => flight.cancel();
  }, [phase]);

  useEffect(() => {
    if (phase !== "identity") return;
    const timer = setTimeout(() => setPhase("flight"), intro.identityHoldMs);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (locked) return;
    if (!location.hash) {
      if (phase === "done") window.scrollTo(0, 0);
      return;
    }
    const timer = setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    }), 600);
    return () => clearTimeout(timer);
  }, [locked, phase]);

  return (
    <MotionConfig reducedMotion="user">
      {phase === "pending" && <div className="introCurtain" aria-hidden="true" />}
      <AnimatePresence initial={false} onExitComplete={() => setPhase("done")}>
        {(phase === "greetings" || phase === "identity") && (
          <motion.div key="curtain" className="introCurtain" aria-hidden="true"
            exit={{ transform: "translate3d(0,-100%,0)" }}
            transition={{ type: "tween", duration: intro.curtainMs / 1000, delay: (intro.flightMs + intro.holdAfterFlightMs) / 1000, ease: [0.23, 1, 0.32, 1] }} />
        )}
      </AnimatePresence>
      {phase === "greetings" && <div className="introGreeting" aria-hidden="true"><span lang={greetings[index].lang}>{greetings[index].text}</span></div>}
      <div ref={content} data-intro-phase={phase} inert={locked && phase !== "pending"}>{children}</div>
    </MotionConfig>
  );
}

