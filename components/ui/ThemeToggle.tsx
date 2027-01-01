"use client";

import { AnimatePresence, motion } from "motion/react";
import { ease } from "@/components/motion/tokens";
import { switchTheme, useTheme } from "@/lib/theme";

/** Ringed planet: the near half of the ring passes in front of the body. */
function PlanetIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" aria-hidden="true">
      <g transform="rotate(-24 12 12)">
        <path d="M3.2 12a8.8 2.9 0 0 1 17.6 0" stroke="#ffc68a" strokeWidth="1.3" />
        <circle cx="12" cy="12" r="5" fill="#a9b8ff" />
        <path d="M8.4 15.5A5 5 0 0 0 17 12a5 5 0 0 0-2.2-4.1A6.4 6.4 0 0 1 8.4 15.5Z" fill="#5c68c9" />
        <motion.path
          d="M3.2 12a8.8 2.9 0 0 0 17.6 0"
          stroke="#ffc68a"
          strokeWidth="1.3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
        />
      </g>
    </svg>
  );
}

const rungs = [
  [5, 7.6, 16.4],
  [8.1, 9, 15],
  [15.9, 9, 15],
  [19, 7.6, 16.4],
] as const;

function HelixIcon() {
  const strand = { strokeWidth: 1.6, strokeLinecap: "round" as const, initial: { pathLength: 0 }, animate: { pathLength: 1 } };
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" aria-hidden="true">
      <g transform="rotate(38 12 12)">
        {rungs.map(([y, from, to], index) => (
          <motion.path
            key={y}
            d={`M${from} ${y}H${to}`}
            stroke="#35b3d8"
            strokeWidth="1.2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 + index * 0.07 }}
          />
        ))}
        <motion.path {...strand} d="M7 2.5C7 7.5 17 7.5 17 12S7 16.5 7 21.5" stroke="#0b76ab" transition={{ duration: 0.8, delay: 0.1, ease }} />
        <motion.path {...strand} d="M17 2.5C17 7.5 7 7.5 7 12s10 4.5 10 9.5" stroke="#6a5fd0" transition={{ duration: 0.8, delay: 0.2, ease }} />
      </g>
    </svg>
  );
}

export default function ThemeToggle() {
  const dark = useTheme() === "dark";

  return (
    <button
      type="button"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        switchTheme(dark ? "light" : "dark", { x: box.left + box.width / 2, y: box.top + box.height / 2 });
      }}
      aria-label={`Switch to ${dark ? "light laboratory" : "dark space"} theme`}
      className="group relative flex h-10 w-[70px] shrink-0 cursor-pointer items-center rounded-full border border-border bg-panel p-[3px] transition-colors duration-500 hover:border-border-strong"
    >
      {/* Each end of the track belongs to one world: stars, or a bonded pair. */}
      <svg viewBox="0 0 70 40" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <g className="fill-foreground-subtle dark:fill-foreground">
          <circle cx="14" cy="15" r="1" /><circle cx="22" cy="24" r="1.3" /><circle cx="26" cy="13" r=".8" />
        </g>
        <g className="stroke-border-strong" strokeWidth="1.1">
          <path d="m46 23 7-7 7 6" /><circle cx="46" cy="23" r="1.9" className="fill-panel" /><circle cx="53" cy="16" r="1.9" className="fill-panel" /><circle cx="60" cy="22" r="1.9" className="fill-panel" />
        </g>
      </svg>
      {/* Positioned by CSS so a saved theme is right before hydration. */}
      <span
        aria-hidden="true"
        className="relative transition-[translate] duration-700 ease-cinematic dark:translate-x-[30px] grid h-8 w-8 place-items-center rounded-full border border-border-strong bg-surface shadow-glow"
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={dark ? "planet" : "helix"}
            className="absolute inset-[3px]"
            initial={{ opacity: 0, rotate: -140, scale: 0.3 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 140, scale: 0.3 }}
            transition={{ duration: 0.7, ease }}
          >
            {dark ? <PlanetIcon /> : <HelixIcon />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
