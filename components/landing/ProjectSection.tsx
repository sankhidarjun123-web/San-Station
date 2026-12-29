'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import type { PortfolioProject } from '@/features/portfolioTypes';

type Project = PortfolioProject & { number: string };

function projectDateRange(project: Project) {
  const start = new Date(project.timeline.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const end = project.timeline.isCurrent
    ? 'Present'
    : project.timeline.endDate
      ? new Date(project.timeline.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
      : 'Date not set';
  return `${start} - ${end}`;
}

function ProjectCard({ project, index, count, progress, fullScreen }: {
  project: Project;
  index: number;
  count: number;
  progress: MotionValue<number>;
  fullScreen: boolean;
}) {
  const step = count > 1 ? 1 / (count - 1) : 1;
  let input: number[];
  let xOutput: string[];
  let scaleOutput: number[];
  let opacityOutput: number[];

  if (count === 1) {
    input = [0, 1];
    xOutput = ['0%', '0%'];
    scaleOutput = [1, 1];
    opacityOutput = [1, 1];
  } else if (index === 0) {
    input = [0, step];
    xOutput = ['0%', '0%'];
    scaleOutput = [1, 0.82];
    opacityOutput = [1, 0];
  } else if (index === count - 1) {
    if (index === 1) {
      input = [0, 1];
      xOutput = ['100%', '0%'];
      scaleOutput = [1, 1];
      opacityOutput = [1, 1];
    } else {
      input = [0, (index - 1) * step, 1];
      xOutput = ['100%', '100%', '0%'];
      scaleOutput = [1, 1, 1];
      opacityOutput = [1, 1, 1];
    }
  } else if (index === 1) {
    input = [0, step, 2 * step];
    xOutput = ['100%', '0%', '0%'];
    scaleOutput = [1, 1, 0.82];
    opacityOutput = [1, 1, 0];
  } else {
    input = [0, (index - 1) * step, index * step, (index + 1) * step];
    xOutput = ['100%', '100%', '0%', '0%'];
    scaleOutput = [1, 1, 1, 0.82];
    opacityOutput = [1, 1, 1, 0];
  }

  const x = useTransform(progress, input, xOutput);
  const scale = useTransform(progress, input, scaleOutput);
  const opacity = useTransform(progress, input, opacityOutput);

  return (
    <motion.article
      aria-label={`${project.name} project`}
      style={{ x: fullScreen ? x : undefined, scale: fullScreen ? scale : undefined, opacity: fullScreen ? opacity : undefined, zIndex: index + 1 }}
      className={fullScreen
        ? 'group absolute inset-0 flex min-h-0 w-full flex-col overflow-hidden border-y border-border bg-surface/95 shadow-[0_18px_65px_rgba(0,0,0,.25)]'
        : 'group relative flex min-h-[560px] w-full shrink-0 flex-col overflow-hidden rounded-[26px] border border-border bg-surface/95 p-3 shadow-panel'}
    >
      <div className={fullScreen
        ? 'relative min-h-0 flex-[1.5] overflow-hidden border-b border-white/15 bg-surface-sunken'
        : 'relative h-[260px] shrink-0 overflow-hidden rounded-[19px] border border-white/15 bg-surface-sunken sm:h-[300px]'}>
        <Image src={project.image.file_url} alt={project.name} fill sizes="100vw" unoptimized className="object-cover transition duration-700 group-hover:scale-[1.045]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,12,24,.08),rgba(4,12,24,.16)_42%,rgba(4,12,24,.9)),radial-gradient(ellipse_at_50%_0%,rgba(90,190,255,.25),transparent_65%)]" />
        <div aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.13)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.13)_1px,transparent_1px)] [background-size:38px_38px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <span aria-hidden="true" className="absolute left-5 top-5 h-8 w-8 rounded-tl-lg border-l border-t border-cyan-100/80 shadow-[-4px_-4px_18px_-9px_rgba(103,218,255,.9)] sm:left-8 sm:top-8" />
        <span aria-hidden="true" className="absolute right-5 top-5 h-8 w-8 rounded-tr-lg border-r border-t border-cyan-100/80 sm:right-8 sm:top-8" />
        <div className="absolute inset-x-6 top-6 flex items-center justify-between font-mono text-[10px] tracking-[.2em] text-white/75 sm:inset-x-10 sm:top-9 sm:text-xs">
          <span>PROJECTS</span>
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_10px_3px_rgba(103,218,255,.8)]" /> CASE FILE {project.number}</span>
        </div>
        <span aria-hidden="true" className="absolute bottom-5 left-5 h-8 w-8 rounded-bl-lg border-b border-l border-cyan-100/80 sm:bottom-8 sm:left-8" />
        <span aria-hidden="true" className="absolute bottom-5 right-5 h-8 w-8 rounded-br-lg border-b border-r border-cyan-100/80 sm:bottom-8 sm:right-8" />
      </div>

      <div className={fullScreen
        ? 'mx-auto flex w-full max-w-[1500px] shrink-0 flex-col px-6 pb-5 pt-4 sm:px-10 sm:pb-7 sm:pt-5 lg:px-[7vw]'
        : 'flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-5 sm:pt-6'}>
        <div className="mb-2 flex items-center justify-between gap-4">
          <span className="text-[10px] font-semibold tracking-[.18em] text-foreground-muted sm:text-[11px]">{project.short_description}</span>
          <span className="font-mono text-xs text-foreground-subtle">/{project.number}</span>
        </div>
        <h2 className="font-display text-[27px] font-semibold tracking-[-.04em] text-foreground sm:text-[34px]">{project.name}</h2>
        <p className="mt-2 max-w-[70ch] text-sm leading-6 text-foreground-secondary sm:text-base">{project.description}</p>
        <p className="mt-2 text-xs text-foreground-muted">{projectDateRange(project)}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 sm:mt-5">
          <div className="flex flex-wrap gap-2" aria-label="Technology stack">
            {project.tech_stack.map((tech, techIndex) => (
              <span key={`${tech.tech}-${techIndex}`} title={tech.tech} className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/20 bg-[#081522]/70 px-2 text-[11px] text-foreground shadow-sm">
                {tech.images && <img src={tech.images} alt="" className="h-5 w-5 object-contain" />}
                {tech.tech}
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-3 text-foreground-secondary">
            {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer" aria-label={`${project.name} GitHub repository`} className="grid h-9 w-9 place-items-center rounded-full border border-border transition hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.7 2.5 4.31 1.77.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.4 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.53.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>
            </a>}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.name} live demo`}
                className="group/link inline-flex h-10 items-center gap-2 rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-4 text-xs font-semibold text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.08)] transition-all duration-300 hover:border-cyan-300/70 hover:bg-cyan-400/20 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                View Live
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectSection({ projects: storedProjects }: { projects: PortfolioProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const projects = storedProjects.map((project, index) => ({ ...project, number: String(index + 1).padStart(2, '0') }));

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reduceMotion) return;

    const measure = () => {
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      section.style.setProperty('--projects-travel', `${viewportHeight * Math.max(0, projects.length - 1)}px`);
    };

    measure();
    window.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, [projects.length, reduceMotion]);

  if (projects.length === 0) {
    return <section id="projects" ref={sectionRef} aria-labelledby="projects-title" className="relative isolate bg-background px-5 py-24 sm:px-10">
      <h2 id="projects-title" className="font-display text-3xl font-semibold tracking-[-.04em] text-foreground">Projects</h2>
      <p className="mt-5 text-foreground-secondary">No projects currently.</p>
    </section>;
  }

  return (
    <section id="projects" ref={sectionRef} aria-label="Projects" className="relative isolate bg-background" style={{ height: reduceMotion ? 'auto' : 'calc(100svh + var(--projects-travel, 400svh))' }}>
      <div className={reduceMotion
        ? 'relative flex flex-col gap-4 py-8'
        : 'sticky top-0 z-10 flex h-svh flex-col overflow-hidden bg-background pt-[124px] sm:pt-[82px]'}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_45%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_48%)]" />
        <div className={reduceMotion ? 'relative z-10 flex w-full flex-col gap-4 px-5 sm:px-10' : 'relative z-10 flex min-h-0 flex-1 w-full'}>
          {projects.map((project, index) => <ProjectCard key={project._id} project={project} index={index} count={projects.length} progress={scrollYProgress} fullScreen={!reduceMotion} />)}
        </div>
      </div>
    </section>
  );
}
