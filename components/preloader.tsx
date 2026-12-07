"use client";
import { siteConfig } from "../config";

import { MotionConfig } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PixelCurtain, waveDelay, type Point } from "./pixel-curtain";
import { startReveal } from "./reveal";
import { collectPageAssets, createPreloader } from "./asset-preloader";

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
  const [step, setStep] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [landing, setLanding] = useState<Point | null>(null);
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
    const count = greetings.length;
    const loadStart = performance.now();
    let fraction = 0;
    let loadedAll = false;
    let eta: number | null = null;
    let step = 0;
    let due = false;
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
    /** The quickest a word may change: one key tap plus a short gap. */
    function fastest() {
      return Number.isFinite(sound.duration)
        ? Math.ceil(sound.duration * 1000) + intro.greetingGapMs
        : intro.greetingMs;
    }
    /**
     * Spread the projected download time over the words still to come, so a
     * slow connection slows every word a little instead of stalling on one.
     */
    function dwell() {
      if (loadedAll) return fastest();
      const elapsed = performance.now() - loadStart;
      const projected = fraction > .02 ? elapsed * (1 - fraction) / fraction : intro.greetingMaxMs * count;
      eta = eta === null ? projected : eta * .6 + projected * .4;
      return Math.min(intro.greetingMaxMs, Math.max(fastest(), eta / Math.max(1, count - step)));
    }
    /** Each word stands for an equal share of the assets; the last one waits for all of them. */
    function open(next: number) {
      return loadedAll || (next < count && fraction >= next / count);
    }
    function schedule() {
      clearTimeout(timer);
      due = false;
      timer = window.setTimeout(() => { due = true; advance(); }, dwell());
    }
    function advance() {
      if (cancelled || !due) return;
      const next = step + 1;
      if (!open(next)) {
        setWaiting(true);
        return;
      }
      setWaiting(false);
      if (next >= count) {
        setPhase("identity");
        return;
      }
      step = next;
      setStep(step);
      tick();
      schedule();
    }

    const preloader = createPreloader(progress => {
      fraction = progress.fraction;
      advance();
    });
    preloader.addFonts();
    preloader.addUrls([
      myInfo.avatar,
      "/key-tap.wav",
      "/earth-surface.webp",
      ...siteConfig.projects.flatMap(project => [project.logo, project.preview]),
    ]);
    // Doodles and other client-placed art appear after the first layout pass.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (content.current) preloader.addUrls(collectPageAssets(content.current));
        preloader.seal();
      });
    });
    void preloader.done.then(() => {
      loadedAll = true;
      advance();
    });
    const capTimer = window.setTimeout(() => {
      loadedAll = true;
      advance();
    }, intro.preloadTimeoutMs);

    document.addEventListener("click", unlock);
    document.addEventListener("keydown", unlock);
    tick();
    schedule();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(capTimer);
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
      // Where the portrait's center will rest once the header lands.
      setLanding({ x: (photo.left + photo.right) / 2 - current.m41, y: (photo.top + photo.bottom) / 2 - current.m42 });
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
    // The portrait lifts slightly mid-flight and settles as it lands.
    const avatar = header.querySelector<HTMLElement>(".profileAvatar");
    const lift = avatar?.animate([
      { transform: "scale(1)" },
      { transform: "scale(1.08)", offset: .42 },
      { transform: "scale(.97)", offset: .86 },
      { transform: "scale(1)" },
    ], { duration: intro.flightMs + 160, easing: "cubic-bezier(.45, 0, .3, 1)" });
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
      lift?.cancel();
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

  const dissolveDelay = Math.max(0, intro.flightMs - intro.curtainOverlapMs);
  const curtainOrigin = useRef<Point | null>(null);
  if (phase === "flight" && !curtainOrigin.current) {
    curtainOrigin.current = landing ?? { x: innerWidth / 2, y: innerHeight / 2 };
  }

  const stopReveal = useRef<(() => void) | null>(null);
  useEffect(() => {
    const root = content.current;
    if (!root || stopReveal.current) return;
    if (phase === "flight" && curtainOrigin.current) {
      const from = curtainOrigin.current;
      const startsAt = performance.now() + dissolveDelay;
      stopReveal.current = startReveal(root, (x, y) => startsAt - performance.now() + waveDelay(from, x, y), startsAt + 900);
    } else if (phase === "skip" || phase === "done") {
      stopReveal.current = startReveal(root);
    }
  }, [phase, dissolveDelay]);
  useEffect(() => () => stopReveal.current?.(), []);

  const index = Math.min(step, greetings.length - 1);
  const previous = step > 0 ? index - 1 : null;

  return (
    <MotionConfig reducedMotion="user">
      {(phase === "pending" || phase === "greetings" || phase === "identity") && <div className="introCurtain" aria-hidden="true" />}
      {phase === "flight" && curtainOrigin.current && (
        <PixelCurtain origin={curtainOrigin.current} delay={dissolveDelay} onDone={() => setPhase("done")} />
      )}
      {(phase === "greetings" || phase === "identity") && greetings.length > 0 && (
        <div className="introGreeting" aria-hidden="true" data-leaving={phase === "identity" ? "" : undefined}
          data-waiting={waiting && phase === "greetings" ? "" : undefined}
          style={{ "--step": step } as CSSProperties}>
          <span className="greetingMark" />
          <span className="greetingWords">
            {previous !== null && <span key={`out-${step}`} className="greetingOut" lang={greetings[previous].lang}>{greetings[previous].text}</span>}
            <span key={step} className="greetingIn" lang={greetings[index].lang}>{greetings[index].text}</span>
          </span>
        </div>
      )}
      <div ref={content} data-intro-phase={phase} inert={locked && phase !== "pending"}>{children}</div>
    </MotionConfig>
  );
}
