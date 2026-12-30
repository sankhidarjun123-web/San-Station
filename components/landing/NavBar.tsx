
"use client";

import { startTransition, useEffect, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import Link from "next/link";
import Image from "next/image";

const links = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Experience", "experience"],
  ["Contact", "contact"],
];

export default function NavBar() {
  const [dark, setDark] = useState(true);
  const [activeSection, setActiveSection] = useState("home");
  const [transition, setTransition] = useState<
    "idle" | "arming" | "revealing"
  >("idle");
  const [targetDark, setTargetDark] = useState<boolean | null>(null);

  const reduceMotion = useReducedMotion();

  // Initialize theme
  useEffect(() => {
    const saved = window.localStorage.getItem("san-station-theme");
    const useDark = saved ? saved === "dark" : true;

    startTransition(() => setDark(useDark));
    document.documentElement.dataset.theme = useDark ? "dark" : "light";
  }, []);

  // Detect active section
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

        if (
          bounds.top <= activationLine &&
          bounds.bottom > activationLine
        ) {
          sectionAtActivationLine = section;
        }

        if (bounds.top <= activationLine && bounds.top > currentTop) {
          currentSection = section;
          currentTop = bounds.top;
        }
      }

      currentSection = sectionAtActivationLine ?? currentSection;

      setActiveSection((previous) =>
        previous === currentSection ? previous : currentSection
      );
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

  // Theme transition
  useEffect(() => {
    if (transition === "idle" || targetDark === null) return;

    const timer = window.setTimeout(() => {
      if (transition === "arming") {
        setDark(targetDark);

        document.documentElement.dataset.theme = targetDark
          ? "dark"
          : "light";

        window.localStorage.setItem(
          "san-station-theme",
          targetDark ? "dark" : "light"
        );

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

      document.documentElement.dataset.theme = next
        ? "dark"
        : "light";

      window.localStorage.setItem(
        "san-station-theme",
        next ? "dark" : "light"
      );

      return;
    }

    if (transition !== "idle") return;

    setTargetDark(next);
    setTransition("arming");
  }

  return (
    <>
      {/* Compact Navbar */}
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 1.15,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="fixed inset-x-0 top-0 z-20 h-[44px] border-b border-[#53bdf6]/50 bg-background/85 shadow-[0_2px_12px_rgba(42,164,231,.08)] backdrop-blur-2xl sm:h-[48px]"
      >
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-full w-full max-w-[1680px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-[3.1%]"
        >
          {/* Logo */}
          <Link
            href="/"
            aria-label="San Station home"
            className="flex shrink-0 items-center justify-center"
          >
            <Image
              src="/icon.png"
              alt=""
              width={30}
              height={24}
              priority
              className="h-[21px] w-[29px] object-contain sm:h-[25px] sm:w-[32px]"
            />
          </Link>

          {/* Navigation Links */}
          <div className="fixed inset-x-0 top-[44px] flex gap-0.5 overflow-x-auto border-b border-[#53bdf6]/15 bg-background/90 px-2 py-1 backdrop-blur-xl sm:static sm:flex-1 sm:justify-center sm:gap-1 sm:overflow-visible sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <LayoutGroup id="main-nav-active-section">
              {links.map(([label, section]) => {
                const active = activeSection === section;

                return (
                  <Link
                    key={section}
                    href={`/#${section}`}
                    onClick={() => setActiveSection(section)}
                    aria-current={active ? "location" : undefined}
                    className={`relative isolate shrink-0 whitespace-nowrap rounded-full border px-2 py-1 text-[10px] no-underline transition-colors sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      active
                        ? "border-primary/50 bg-primary/10 text-foreground-accent shadow-[0_0_10px_rgba(53,150,219,.12)]"
                        : "border-transparent text-foreground-secondary hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-nav-indicator"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 rounded-full border border-[#5cb0eb]/50 bg-[linear-gradient(180deg,rgba(49,117,166,.28),rgba(23,59,91,.28))] shadow-[0_0_14px_rgba(53,150,219,.15),inset_0_-2px_4px_rgba(83,184,246,.2)]"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                type: "spring",
                                stiffness: 420,
                                damping: 34,
                              }
                        }
                      />
                    )}

                    <span className="relative z-10">{label}</span>
                  </Link>
                );
              })}
            </LayoutGroup>
          </div>

          {/* Theme Toggle */}
          <div className="flex shrink-0 items-center justify-end">
            <button
              type="button"
              onClick={toggleTheme}
              disabled={transition !== "idle"}
              aria-busy={transition !== "idle"}
              aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
              aria-pressed={dark}
              className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0.5 text-foreground-secondary"
            >
              <span
                aria-hidden="true"
                className="hidden text-base leading-none sm:block"
              >
                ☼
              </span>

              <span className="relative block h-[19px] w-[30px] rounded-full border border-primary shadow-[0_0_6px_rgba(67,172,233,.18)]">
                <span
                  className={`absolute left-0.5 top-0.5 grid h-[13px] w-[13px] place-items-center rounded-full bg-[linear-gradient(145deg,#f6fbff,#94d8ff)] text-[10px] leading-none text-[#174263] shadow-[0_0_5px_#65c7ff] transition-transform duration-200 ${
                    dark ? "translate-x-[11px]" : "translate-x-0"
                  }`}
                >
                  {dark ? "☾" : "☼"}
                </span>
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Theme Transition Overlay */}
      <AnimatePresence>
        {transition !== "idle" && (
          <motion.div
            key="theme-transition"
            role="status"
            aria-live="polite"
            className={`fixed inset-0 z-[100] grid place-items-center ${
              targetDark
                ? "bg-[#030b14] text-[#e7f2ff]"
                : "bg-[#eef5fb] text-[#17344d]"
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: transition === "arming" ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: transition === "arming" ? 0.2 : 0.42,
              ease: "easeInOut",
            }}
          >
            <div className="relative flex flex-col items-center gap-5 px-6 text-center">
              <motion.div
                aria-hidden="true"
                className="relative grid h-28 w-28 place-items-center rounded-full border border-cyan-300/55 shadow-[0_0_35px_rgba(55,180,244,.25),inset_0_0_24px_rgba(55,180,244,.12)] sm:h-36 sm:w-36"
                initial={{ scale: 0.72, rotate: -35 }}
                animate={{
                  scale: transition === "arming" ? 1 : 1.08,
                  rotate: transition === "arming" ? 0 : 18,
                }}
                transition={{
                  duration: 0.48,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="absolute inset-3 rounded-full border border-blue-300/35" />

                <span className="absolute h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_14px_4px_rgba(103,218,255,.75)]" />

                <svg
                  viewBox="0 0 64 48"
                  className="h-12 w-14 text-cyan-200/80"
                  fill="none"
                >
                  <ellipse
                    cx="32"
                    cy="24"
                    rx="25"
                    ry="10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    transform="rotate(-24 32 24)"
                  />
                  <ellipse
                    cx="32"
                    cy="24"
                    rx="25"
                    ry="10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    transform="rotate(-55 32 24)"
                  />
                </svg>
              </motion.div>

              <motion.p
                className="font-mono text-[11px] tracking-[.22em] text-current/75 sm:text-xs"
                initial={{ opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.08,
                  duration: 0.25,
                }}
              >
                {targetDark
                  ? "ENTERING DARK MODE"
                  : "ENTERING LIGHT MODE"}
              </motion.p>

              <span
                aria-hidden="true"
                className="h-px w-40 overflow-hidden bg-current/15"
              >
                <motion.i
                  className="block h-full w-1/2 bg-cyan-400 shadow-[0_0_9px_2px_rgba(74,197,255,.6)]"
                  initial={{ x: "-100%" }}
                  animate={{
                    x: transition === "arming" ? "200%" : "280%",
                  }}
                  transition={{
                    duration: 0.55,
                    ease: "easeInOut",
                  }}
                />
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
