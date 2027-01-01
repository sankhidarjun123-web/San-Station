"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import ActionLink from "@/components/motion/ActionLink";
import MaskText from "@/components/motion/MaskText";
import Tilt from "@/components/motion/Tilt";
import { ease, inView, rise, spring, stagger } from "@/components/motion/tokens";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { dateRange } from "@/lib/dates";
import type { PortfolioProject } from "@/features/portfolioTypes";

/** Each project holds still for half its scroll, then hands over to the next. */
function withDwell(position: number) {
  const index = Math.floor(position);
  const t = Math.min(1, Math.max(0, (position - index - 0.25) / 0.5));
  return index + t * t * (3 - 2 * t);
}

/* Automatically detects the image's actual aspect ratio. */
function ProjectPreview({ src, name }: { src: string; name: string }) {
  const [aspectRatio, setAspectRatio] = useState(16 / 10);

  return (
    <Tilt rest={5} maxWidth={`min(760px, ${(58 * aspectRatio).toFixed(1)}svh)`} className="panel group/preview w-full p-2 sm:p-2.5">
      <div className="relative w-full overflow-hidden rounded-[calc(var(--panel-radius)*.65)] bg-surface-sunken" style={{ aspectRatio }}>
        <Image
          src={src}
          alt={`${name} project preview`}
          fill
          unoptimized
          sizes="(max-width: 767px) 92vw, 52vw"
          className="object-contain transition-transform duration-1000 ease-cinematic group-hover/preview:scale-[1.035]"
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth && naturalHeight) setAspectRatio(naturalWidth / naturalHeight);
          }}
        />
        {/* A band of light crosses the glass on hover. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[130%] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-cinematic group-hover/preview:translate-x-[430%]" />
      </div>
    </Tilt>
  );
}

function ProjectDetails({ project }: { project: PortfolioProject }) {
  return (
    <>
      <p className="text-sm text-foreground-accent sm:text-base">{project.short_description}</p>
      <h3 className="mt-3 break-words font-display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
        {project.name}
      </h3>
      <p className="mt-3 font-mono text-[0.8125rem] text-foreground-muted">{dateRange(project.timeline)}</p>
      <p className="mt-5 max-w-[62ch] whitespace-pre-line break-words text-[0.9375rem] leading-relaxed text-foreground-secondary lg:text-base lg:leading-[1.7]">
        {project.description}
      </p>

      <ul className="mt-6 flex list-none flex-wrap gap-2" aria-label="Technology stack">
        {project.tech_stack.map((tech, index) => (
          <li key={`${tech.tech}-${index}`} className="chip py-1.5 pl-1.5">
            {tech.images && (
              <span className="logo-plate h-6 w-6"><img src={tech.images} alt="" className="h-[62%] w-[62%] object-contain" /></span>
            )}
            {tech.tech}
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {project.live_url && (
          <ActionLink href={project.live_url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.name} live demo`}>
            View Live
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 transition-transform duration-500 ease-cinematic group-hover/action:-translate-y-0.5 group-hover/action:translate-x-0.5">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </ActionLink>
        )}
        {project.github_url && (
          <ActionLink variant="outline" href={project.github_url} target="_blank" rel="noreferrer" aria-label={`${project.name} GitHub repository`} className="w-13 px-0!">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current transition-transform duration-500 ease-cinematic group-hover/action:-rotate-12 group-hover/action:scale-110">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.7 2.5 4.31 1.77.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.12 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.53.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </ActionLink>
        )}
      </div>
    </>
  );
}

/** One project inside the pinned stage. `t` is -1 before, 0 while held, 1 after. */
function StagedProject({ project, index, position }: { project: PortfolioProject; index: number; position: MotionValue<number> }) {
  const t = useTransform(position, (value) => Math.min(1, Math.max(-1, value - index)));
  const visibility = useTransform(t, (value) => (Math.abs(value) > 0.7 ? "hidden" : "visible"));

  // Previews turn on a wheel; copy lifts away faster so the two never overlap.
  const x = useTransform(t, (value) => `${value < 0 ? -value * 70 : -value * 45}%`);
  const rotateY = useTransform(t, (value) => value * 48);
  const scale = useTransform(t, (value) => 1 - Math.abs(value) * 0.28);
  const imageOpacity = useTransform(t, (value) => 1 - Math.min(1, Math.abs(value) * 1.3));
  const y = useTransform(t, (value) => -value * 150);
  const textOpacity = useTransform(t, (value) => 1 - Math.min(1, Math.abs(value) * 2.6));
  const hasImage = Boolean(project.image?.file_url);

  return (
    <motion.article
      aria-label={`${project.name} project`}
      style={{ visibility }}
      className={`absolute inset-0 grid items-center gap-10 lg:gap-16 ${hasImage ? "grid-cols-[1.12fr_1fr]" : "mx-auto max-w-3xl"}`}
    >
      {hasImage && (
        <motion.div style={{ x, rotateY, scale, opacity: imageOpacity, transformPerspective: 1400 }}>
          <ProjectPreview src={project.image.file_url} name={project.name} />
        </motion.div>
      )}
      <motion.div style={{ y, opacity: textOpacity }} className="max-h-full min-w-0 overflow-y-auto px-1 py-4 [scrollbar-width:none]">
        <ProjectDetails project={project} />
      </motion.div>
    </motion.article>
  );
}

function PinnedProjects({ projects }: { projects: PortfolioProject[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, (value) => withDwell(value * (projects.length - 1)));
  useMotionValueEvent(position, "change", (value) => setActive(Math.round(value)));

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + index * window.innerHeight, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} style={{ height: `${projects.length * 100}svh` }}>
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden px-8 pb-8 pt-24 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="projects-title" className="display-heading"><MaskText text="Projects" /></h2>
          <div className="flex gap-1 pb-1.5" role="group" aria-label="Jump to project">
            {projects.map((project, index) => (
              <button
                key={project._id}
                type="button"
                onClick={() => goTo(index)}
                aria-current={active === index ? "true" : undefined}
                className={`relative cursor-pointer px-3 py-2 text-sm transition-colors duration-300 ${active === index ? "text-foreground" : "text-foreground-muted hover:text-foreground"}`}
              >
                {project.name}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-border" />
                {active === index && <motion.span layoutId="active-project" aria-hidden="true" transition={spring.snappy} className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />}
              </button>
            ))}
          </div>
        </div>
        <div className="relative mx-auto mt-2 min-h-0 w-full max-w-[1440px] flex-1">
          {projects.map((project, index) => (
            <StagedProject key={project._id} project={project} index={index} position={position} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StackedProjects({ projects }: { projects: PortfolioProject[] }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <h2 id="projects-title" className="display-heading"><MaskText text="Projects" /></h2>
      <div className="mt-12 space-y-24">
        {projects.map((project) => (
          <article key={project._id} aria-label={`${project.name} project`}>
            {project.image?.file_url && (
              <motion.div initial={{ opacity: 0, y: 60, rotateX: 14, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={inView} transition={{ duration: 1.2, ease }} style={{ transformPerspective: 1000 }}>
                <ProjectPreview src={project.image.file_url} name={project.name} />
              </motion.div>
            )}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={stagger()} className="mt-7">
              <motion.div variants={rise}><ProjectDetails project={project} /></motion.div>
            </motion.div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function ProjectSection({ projects }: { projects: PortfolioProject[] }) {
  // Small, short or reduced-motion screens scroll normally instead of pinning.
  const stacked = useMediaQuery("(max-width: 1023px), (max-height: 619px), (prefers-reduced-motion: reduce)");

  return (
    <section id="projects" data-atmosphere="projects" aria-labelledby="projects-title" className="relative">
      {projects.length === 0
        ? (
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12">
            <h2 id="projects-title" className="display-heading">Projects</h2>
            <p className="mt-5 text-foreground-secondary">No projects currently.</p>
          </div>
        )
        : stacked ? <StackedProjects projects={projects} /> : <PinnedProjects projects={projects} />}
    </section>
  );
}
