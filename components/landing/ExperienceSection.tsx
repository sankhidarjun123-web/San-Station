'use client';

import { motion, useReducedMotion } from 'motion/react';

type ExperienceTechnology = {
  name: string;
  mark: string;
  color: string;
};

const technologies: ExperienceTechnology[] = [
  { name: 'React', mark: 'R', color: '#61dafb' },
  { name: 'Next.js', mark: 'N', color: 'currentColor' },
  { name: 'TypeScript', mark: 'TS', color: '#3178c6' },
  { name: 'Node.js', mark: 'JS', color: '#68a84f' },
];

export default function ExperienceSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative z-[2] scroll-mt-24 bg-transparent px-5 py-20 sm:px-8 sm:py-28 lg:px-[5vw] lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute left-[12%] top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[90px]" />
      <div className="relative w-full">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 sm:mb-14"
        >
          <p className="mb-2 font-mono text-[10px] tracking-[.24em] text-foreground-accent sm:text-xs">04 / EXPERIENCE</p>
          <h2 id="experience-title" className="font-display text-3xl font-semibold tracking-[-.05em] text-foreground sm:text-4xl lg:text-[46px]">Where I&apos;ve worked</h2>
        </motion.div>

        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 54, scale: 0.975 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 1.45, delay: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="relative grid min-h-[520px] w-full grid-cols-1 content-center gap-9 bg-transparent py-10 sm:min-h-[600px] sm:gap-12 sm:py-14 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:min-h-[680px] lg:gap-16 lg:py-16"
        >
          <div className="flex items-start gap-6 sm:gap-9 lg:gap-12">
            <div role="img" aria-label="Northstar Labs company logo" className="relative grid h-[132px] w-[132px] shrink-0 place-items-center overflow-hidden bg-[radial-gradient(circle_at_35%_25%,#7ee8ff,#347dbb_44%,#142c58_100%)] shadow-[0_16px_44px_rgba(37,129,206,.3)] sm:h-[172px] sm:w-[172px] lg:h-[210px] lg:w-[210px]">
              <svg aria-hidden="true" viewBox="0 0 64 64" className="h-[58%] w-[58%] drop-shadow-[0_2px_10px_rgba(255,255,255,.3)]">
                <path d="M32 3 38.5 24.5 60 32 38.5 39.5 32 61 25.5 39.5 4 32 25.5 24.5 32 3Z" fill="none" stroke="white" strokeWidth="2.6" strokeLinejoin="round" />
                <path d="M32 15 36 28 49 32 36 36 32 49 28 36 15 32 28 28 32 15Z" fill="white" />
                <circle cx="32" cy="32" r="2.4" fill="#367ebc" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-medium tracking-[.15em] text-foreground-muted sm:text-xs">
                <span className="bg-primary/10 px-3 py-1.5 text-foreground-accent">JAN 2024 - PRESENT</span>
                <span>INTERNSHIP</span>
              </div>
              <h3 className="font-display text-[clamp(26px,3.5vw,42px)] font-semibold tracking-[-.045em] text-foreground">Full Stack Developer</h3>
              <p className="mt-1 text-sm font-medium text-foreground-accent sm:text-base">Northstar Labs <span className="px-1.5 text-foreground-subtle">/</span> Remote</p>
              <p className="mt-4 max-w-[78ch] text-sm leading-6 text-foreground-secondary sm:text-base sm:leading-7">Built and refined responsive product experiences, worked across frontend and API layers, and partnered with design to turn early ideas into reliable features.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pl-[156px] sm:pl-[211px] md:max-w-[240px] md:justify-end md:pl-0" aria-label="Technologies used">
            {technologies.map((technology) => (
              <span key={technology.name} aria-label={technology.name} title={technology.name} className="grid h-10 w-10 place-items-center bg-background/75 text-xs font-semibold shadow-sm transition duration-300 hover:-translate-y-0.5" style={{ color: technology.color }}>
                {technology.mark}
              </span>
            ))}
          </div>
        </motion.article>
      </div>
    </section>
  );
}


