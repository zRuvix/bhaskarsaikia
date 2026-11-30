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
    const sound = new Audio("/key-tap.wav");
    sound.volume = Math.min(1, siteConfig.sound.greetingVolume);
    let assetsReady = false;
    let step = 0;
    let started = performance.now();
    let timer: number;
    let blocked = false;

    function tick() {
      if (blocked || document.hidden || !sound.volume) return;
      sound.currentTime = 0;
      void sound.play().catch(error => {
        if (error.name === "NotAllowedError") blocked = true;
      });
    }
    function unlock() {
      if (!blocked) return;
      blocked = false;
      // A gesture unlocks playback for this greeting and subsequent ticks.
      tick();
    }
    function schedule() {
      const interval = Number.isFinite(sound.duration)
        ? Math.ceil(sound.duration * 1000) + intro.greetingGapMs
        : intro.greetingMs;
      clearTimeout(timer);
      timer = window.setTimeout(advance, Math.max(0, started + interval - performance.now()));
    }
    function advance() {
      step++;
      if (step >= greetings.length && assetsReady) {
        setPhase("identity");
        return;
      }
      started = performance.now();
      setIndex(step % greetings.length);
      tick();
      schedule();
    }
    sound.addEventListener("loadedmetadata", schedule);
    document.addEventListener("click", unlock);
    document.addEventListener("keydown", unlock);
    tick();
    schedule();
    const capTimer = window.setTimeout(() => { assetsReady = true; }, intro.preloadTimeoutMs);
    const portrait = new Image();
    portrait.src = myInfo.avatar;
    const assets = Promise.allSettled([
      portrait.decode(),
      document.fonts.load('400 26px "Nunito"'),
      document.fonts.load('700 58px "Tangerine"'),
      document.fonts.load('400 13px "Istok Web"'),
    ]);
    assets.then(() => {
      if (!cancelled) assetsReady = true;
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(capTimer);
      sound.removeEventListener("loadedmetadata", schedule);
      document.removeEventListener("click", unlock);
      document.removeEventListener("keydown", unlock);
      sound.pause();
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
    // The subtitle resumes its place in the header during flight. Ease the
    // name from the portrait's midpoint into the space above the subtitle.
    const title = header.querySelector("h1");
    const photo = header.querySelector(".profileAvatar")?.getBoundingClientRect();
    const word = title?.getBoundingClientRect();
    const titleFlight = title && photo && word ? title.animate([
      { transform: `translateY(${(photo.top + photo.bottom - word.top - word.bottom) / 2}px)` },
      { transform: "translateY(0)" },
    ], { duration: intro.flightMs, easing: "cubic-bezier(.35, 0, .22, 1)" }) : undefined;
    return () => {
      flight.cancel();
      titleFlight?.cancel();
    };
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

