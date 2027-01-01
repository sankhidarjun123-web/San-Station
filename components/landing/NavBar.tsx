"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { ease, spring } from "@/components/motion/tokens";

const links = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Experience", "experience"],
  ["Contact", "contact"],
];

export default function NavBar() {
  const [activeSection, setActiveSection] = useState("home");
  const stripRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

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

  // Keep the active link centred when the strip overflows on small screens.
  useEffect(() => {
    const strip = stripRef.current;
    const link = strip?.querySelector<HTMLElement>("[aria-current]");
    if (!strip || !link || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [activeSection]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, delay: 0.5, ease }}
      className="pointer-events-none fixed inset-x-0 top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2.5 [&>*]:pointer-events-auto"
      >
        {/* Logo */}
        <Link
          href="/"
          aria-label="San Station home"
          className="group relative block h-10 w-10 shrink-0 rounded-full border border-border-strong p-[3px]"
        >
          <Image
            src="/icon.png"
            alt=""
            width={34}
            height={34}
            priority
            className="h-full w-full rounded-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-110"
          />
          <span aria-hidden="true" className="absolute -inset-[3px] rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <i className="ambient-motion block h-full w-full animate-[orbit-spin_2.4s_linear_infinite] before:absolute before:left-1/2 before:top-0 before:h-1.5 before:w-1.5 before:-translate-x-1/2 before:rounded-full before:bg-accent" />
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="relative min-w-0 overflow-hidden rounded-full border border-border bg-background/90 md:bg-background/70 md:backdrop-blur-lg">
          <motion.div
            ref={stripRef}
            layoutScroll
            data-native-scroll
            className="relative flex gap-0.5 overflow-x-auto p-1 [scrollbar-width:none] max-sm:[mask-image:linear-gradient(90deg,transparent,#000_14px,#000_calc(100%-22px),transparent)] [&::-webkit-scrollbar]:hidden"
          >
            {links.map(([label, section]) => {
              const active = activeSection === section;

              return (
                <Link
                  key={section}
                  href={`/#${section}`}
                  onClick={() => setActiveSection(section)}
                  aria-current={active ? "location" : undefined}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.8125rem] font-medium no-underline -outline-offset-2 transition-colors duration-300 sm:px-4 ${
                    active ? "text-foreground-inverted" : "text-foreground-secondary hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav-indicator"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-cta"
                      transition={spring.snappy}
                    />
                  )}
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </motion.div>
          <motion.span
            aria-hidden="true"
            style={{ scaleX: scrollYProgress }}
            className="absolute inset-x-5 bottom-0 h-px origin-left bg-primary"
          />
        </div>

        <ThemeToggle />
      </nav>
    </motion.header>
  );
}
