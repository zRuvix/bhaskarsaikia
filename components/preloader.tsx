"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const greetings = [
  ["en", "Hello"], ["fr", "Bonjour"], ["hi", "स्वागत है"], ["hi", "नमस्कार"],
  ["it", "Ciao"], ["pt", "Olá"], ["ja", "こんにちは"], ["sv", "Hallå"], ["de", "Guten Tag"],
];
const portraitUrl = "/bhaskar-avatar.webp";
const beat = 180;
const flight = { type: "tween", duration: 0.65, ease: [0.77, 0, 0.175, 1] } as const;
type Phase = "pending" | "greetings" | "identity" | "flight" | "done" | "skip";
const PhaseContext = createContext<Phase>("skip");

export function ProfileMark({ name = false, source = false }: { name?: boolean; source?: boolean }) {
  const phase = useContext(PhaseContext);
  const shared = source || phase === "flight";
  return (
    <motion.span
      key={shared ? "shared" : "static"}
      className={name ? "profileWord" : "profileAvatar"}
      aria-hidden={name ? undefined : true}
      layoutId={shared ? (name ? "name" : "logo") : undefined}
      transition={{ layout: flight }}
    >
      {name ? "Bhaskar" : <img src={portraitUrl} width={60} height={60} alt="" />}
    </motion.span>
  );
}

export function Preloader({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("pending");
  const [index, setIndex] = useState(0);
  const decided = useRef(false);
  const locked = phase !== "done" && phase !== "skip";

  useLayoutEffect(() => {
    if (decided.current) return;
    decided.current = true;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setPhase(matchMedia("(prefers-reduced-motion: reduce)").matches ? "skip" : "greetings");
  }, []);

  useLayoutEffect(() => {
    if (!locked) return;
    document.documentElement.classList.add("introLocked");
    return () => document.documentElement.classList.remove("introLocked");
  }, [locked]);

  useEffect(() => {
    if (phase !== "greetings") return;
    let cancelled = false;
    const cycle = window.setInterval(() => setIndex(i => (i + 1) % greetings.length), beat);
    let minimumTimer: number;
    let capTimer: number;
    const minimum = new Promise<void>(resolve => { minimumTimer = window.setTimeout(resolve, greetings.length * beat); });
    const cap = new Promise<void>(resolve => { capTimer = window.setTimeout(resolve, 10000); });
    const portrait = new Image();
    portrait.src = portraitUrl;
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

  useEffect(() => {
    if (phase !== "identity") return;
    const timer = setTimeout(() => setPhase("flight"), 600);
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
      <LayoutGroup id="arex-intro">
        <PhaseContext.Provider value={phase}>
          {phase === "pending" && <div className="introCurtain" aria-hidden="true" />}
          <AnimatePresence initial={false} onExitComplete={() => setPhase("done")}>
            {(phase === "greetings" || phase === "identity") && (
              <motion.div key="curtain" className="introCurtain" aria-hidden="true"
                exit={{ transform: "translate3d(0,-100%,0)" }}
                transition={{ type: "tween", duration: 0.28, delay: 0.78, ease: [0.23, 1, 0.32, 1] }} />
            )}
          </AnimatePresence>
          {phase === "greetings" && <div className="introGreeting" aria-hidden="true"><span lang={greetings[index][0]}>{greetings[index][1]}</span></div>}
          {phase === "identity" && <div className="introIdentity" aria-hidden="true"><ProfileMark source /><ProfileMark source name /></div>}
          <div data-intro-phase={phase} inert={locked && phase !== "pending"}>{children}</div>
        </PhaseContext.Provider>
      </LayoutGroup>
    </MotionConfig>
  );
}

