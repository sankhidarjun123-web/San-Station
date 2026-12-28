"use client";

import { startTransition, useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Link from "next/link";

const links = [
  ["Home", "home"], ["About", "about"], ["Projects", "projects"],
  ["Skills", "skills"], ["Experience", "experience"], ["Contact", "contact"],
];

export default function NavBar() {
  const [dark, setDark] = useState(true);
  const [activeSection, setActiveSection] = useState("home");
  const [transition, setTransition] = useState<"idle" | "arming" | "revealing">("idle");
  const [targetDark, setTargetDark] = useState<boolean | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const saved = window.localStorage.getItem("san-station-theme");
    const useDark = saved ? saved === "dark" : true;
    startTransition(() => setDark(useDark));
    document.documentElement.dataset.theme = useDark ? "dark" : "light";
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      frame = 0;
      const activationLine = window.innerHeight * 0.3;
      let currentSection = "home";
      let currentTop = Number.NEGATIVE_INFINITY;
      let sectionAtActivationLine: string | null = null;

      for (const [, section] of links) {
        const element = document.getElementById(section);
        const bounds = element?.getBoundingClientRect();
        if (!bounds) continue;

        if (bounds.top <= activationLine && bounds.bottom > activationLine) {
          sectionAtActivationLine = section;
        }
        if (bounds.top <= activationLine && bounds.top > currentTop) {
          currentSection = section;
          currentTop = bounds.top;
        }
      }

      currentSection = sectionAtActivationLine ?? currentSection;
      setActiveSection((previous) => previous === currentSection ? previous : currentSection);
    };
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
    };
  }, []);


  useEffect(() => {
    if (transition === "idle" || targetDark === null) return;

    const timer = window.setTimeout(() => {
      if (transition === "arming") {
        setDark(targetDark);
        document.documentElement.dataset.theme = targetDark ? "dark" : "light";
        window.localStorage.setItem("san-station-theme", targetDark ? "dark" : "light");
        setTransition("revealing");
      } else {
        setTransition("idle");
        setTargetDark(null);
      }
    }, transition === "arming" ? 480 : 420);

    return () => window.clearTimeout(timer);
  }, [targetDark, transition]);
  function toggleTheme() {
    const next = !dark;
    if (reduceMotion) {
      setDark(next);
      document.documentElement.dataset.theme = next ? "dark" : "light";
      window.localStorage.setItem("san-station-theme", next ? "dark" : "light");
      return;
    }
    if (transition !== "idle") return;
    setTargetDark(next);
    setTransition("arming");
  }

  return <><motion.header initial={reduceMotion ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-x-0 top-0 z-20 h-[70px] border-b border-[#53bdf6]/75 bg-background/85 shadow-[0_2px_16px_rgba(42,164,231,.11)] backdrop-blur-2xl sm:h-[82px]">
    <nav aria-label="Main navigation" className="mx-auto flex h-full w-full max-w-[1680px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-[3.1%]">
      <Link href="/" aria-label="San Station home" className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[14px] tracking-[.16em] text-foreground no-underline sm:flex-[0_0_270px] sm:gap-4 sm:text-xl sm:tracking-[.22em]">
        <svg viewBox="0 0 58 42" fill="none" aria-hidden="true" className="h-8 w-[39px] stroke-[#dff2ff] [stroke-width:1.45] [filter:drop-shadow(0_0_5px_rgba(111,196,255,.45))] sm:h-[42px] sm:w-[58px]"><ellipse cx="28" cy="21" rx="24" ry="8.5" transform="rotate(-26 28 21)"/><ellipse cx="28" cy="21" rx="13" ry="13"/><path d="M5 31 50 10"/></svg>
        <span>SAN STATION</span>
      </Link>
      <div className="fixed inset-x-0 top-[70px] flex gap-[3px] overflow-x-auto border-b border-[#53bdf6]/20 bg-background/90 px-3 py-2 backdrop-blur-xl sm:static sm:flex-1 sm:justify-center sm:gap-2 sm:overflow-visible sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <LayoutGroup id="main-nav-active-section">
        {links.map(([label, section]) => {
          const active = activeSection === section;
          return (
            <Link
              key={section}
              href={`/#${section}`}
              onClick={() => setActiveSection(section)}
              aria-current={active ? "location" : undefined}
              className={`relative isolate shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] no-underline transition-colors sm:px-[clamp(11px,1.1vw,18px)] sm:py-[11px] sm:text-base ${active ? "border-primary/50 bg-primary/10 text-foreground-accent shadow-[0_0_14px_rgba(53,150,219,.16)]" : "border-transparent text-foreground-secondary hover:text-foreground"}`}
            >
              {active && <motion.span layoutId="active-nav-indicator" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 rounded-full border border-[#5cb0eb]/50 bg-[linear-gradient(180deg,rgba(49,117,166,.28),rgba(23,59,91,.28))] shadow-[0_0_18px_rgba(53,150,219,.2),inset_0_-2px_5px_rgba(83,184,246,.24)]" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative z-10">{label}</span>
            </Link>
          );
        })}
        </LayoutGroup>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-1.5 sm:flex-[0_0_270px] sm:gap-7">
        <button type="button" onClick={toggleTheme} disabled={transition !== "idle"} aria-busy={transition !== "idle"} aria-label={`Switch to ${dark ? "light" : "dark"} theme`} aria-pressed={dark} className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1.5 text-foreground-secondary">
          <span aria-hidden="true" className="hidden text-[27px] leading-none sm:block">☼</span>
          <span className="relative block h-[27px] w-[39px] rounded-full border border-primary shadow-[0_0_9px_rgba(67,172,233,.24)] sm:w-[45px]"><span className={`absolute left-0.5 top-0.5 grid h-[21px] w-[21px] place-items-center rounded-full bg-[linear-gradient(145deg,#f6fbff,#94d8ff)] text-base leading-none text-[#174263] shadow-[0_0_8px_#65c7ff] transition-transform duration-200 ${dark ? "translate-x-3 sm:translate-x-[18px]" : "translate-x-0"}`}>{dark ? "☾" : "☼"}</span></span>
        </button>
        <Link href="/#contact" className="whitespace-nowrap border border-primary px-2.5 py-[9px] text-xs text-foreground no-underline shadow-[0_0_12px_rgba(51,157,220,.12)] transition hover:bg-primary/10 hover:shadow-[0_0_18px_rgba(51,157,220,.24)] sm:px-5 sm:py-[13px] sm:text-base">Let’s Connect <span aria-hidden="true" className="ml-0.5 text-base sm:ml-[7px] sm:text-lg">↗</span></Link>
      </div>
    </nav>
  </motion.header>
    <AnimatePresence>
      {transition !== "idle" && (
        <motion.div
          key="theme-transition"
          role="status"
          aria-live="polite"
          className={`fixed inset-0 z-[100] grid place-items-center ${targetDark ? "bg-[#030b14] text-[#e7f2ff]" : "bg-[#eef5fb] text-[#17344d]"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: transition === "arming" ? 1 : 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: transition === "arming" ? 0.2 : 0.42, ease: "easeInOut" }}
        >
          <div className="relative flex flex-col items-center gap-5 px-6 text-center">
            <motion.div
              aria-hidden="true"
              className="relative grid h-28 w-28 place-items-center rounded-full border border-cyan-300/55 shadow-[0_0_35px_rgba(55,180,244,.25),inset_0_0_24px_rgba(55,180,244,.12)] sm:h-36 sm:w-36"
              initial={{ scale: 0.72, rotate: -35 }}
              animate={{ scale: transition === "arming" ? 1 : 1.08, rotate: transition === "arming" ? 0 : 18 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="absolute inset-3 rounded-full border border-blue-300/35" />
              <span className="absolute h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_14px_4px_rgba(103,218,255,.75)]" />
              <svg viewBox="0 0 64 48" className="h-12 w-14 text-cyan-200/80" fill="none">
                <ellipse cx="32" cy="24" rx="25" ry="10" stroke="currentColor" strokeWidth="1.5" transform="rotate(-24 32 24)" />
                <ellipse cx="32" cy="24" rx="25" ry="10" stroke="currentColor" strokeWidth="1.5" transform="rotate(-55 32 24)" />
              </svg>
            </motion.div>
            <motion.p className="font-mono text-[11px] tracking-[.22em] text-current/75 sm:text-xs" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.25 }}>
              {targetDark ? "ENTERING DARK MODE" : "ENTERING LIGHT MODE"}
            </motion.p>
            <span aria-hidden="true" className="h-px w-40 overflow-hidden bg-current/15">
              <motion.i className="block h-full w-1/2 bg-cyan-400 shadow-[0_0_9px_2px_rgba(74,197,255,.6)]" initial={{ x: "-100%" }} animate={{ x: transition === "arming" ? "200%" : "280%" }} transition={{ duration: 0.55, ease: "easeInOut" }} />
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </>;
}




