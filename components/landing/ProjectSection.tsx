'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';

type Tech = 'react' | 'next' | 'typescript' | 'node' | 'figma' | 'python' | 'postgres' | 'tailwind' | 'aws' | 'redis';
type Project = {
  number: string;
  name: string;
  description: string;
  category: string;
  image: string;
  imageAlt: string;
  technologies: Tech[];
  repo: string;
  demo: string;
};

const projects: Project[] = [
  {
    number: '01', name: 'Orbit Finance', category: 'FINTECH / DASHBOARD',
    description: 'A calm command center for personal finance, bringing spending patterns and long term goals into focus.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Glowing data visualizations on a dark analytics dashboard',
    technologies: ['react', 'next', 'typescript', 'tailwind'],
    repo: 'https://github.com/example/orbit-finance', demo: 'https://orbit-finance.example.com',
  },
  {
    number: '02', name: 'Atlas Workspace', category: 'PRODUCTIVITY / SAAS',
    description: 'A shared workspace that turns scattered team notes into clear plans, milestones, and momentum.',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Modern collaborative studio with warm natural light',
    technologies: ['next', 'typescript', 'node', 'postgres'],
    repo: 'https://github.com/example/atlas-workspace', demo: 'https://atlas-workspace.example.com',
  },
  {
    number: '03', name: 'Field Notes', category: 'DISCOVERY / MOBILE',
    description: 'A pocket-sized guide to finding remarkable local places, saved and shared by curious people.',
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Quiet mountain lake and forest discovered on a journey',
    technologies: ['react', 'typescript', 'node', 'redis'],
    repo: 'https://github.com/example/field-notes', demo: 'https://field-notes.example.com',
  },
  {
    number: '04', name: 'Lumen Studio', category: 'CREATIVE / PLATFORM',
    description: 'A lightweight creative portfolio builder designed to let the work take up all the room it deserves.',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Minimal creative studio with sculptural lighting',
    technologies: ['next', 'typescript', 'figma', 'tailwind'],
    repo: 'https://github.com/example/lumen-studio', demo: 'https://lumen-studio.example.com',
  },
  {
    number: '05', name: 'Signal Garden', category: 'DATA / VISUALIZATION',
    description: 'A live visual map of environmental signals that makes complex city data easier to explore.',
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Deep blue ocean surface with luminous natural patterns',
    technologies: ['react', 'python', 'postgres', 'aws'],
    repo: 'https://github.com/example/signal-garden', demo: 'https://signal-garden.example.com',
  },
];

export const projectCount = projects.length;

const techMarks: Record<Tech, { label: string; mark: string; color: string }> = {
  react: { label: 'React', mark: 'R', color: '#61dafb' },
  next: { label: 'Next.js', mark: 'N', color: 'currentColor' },
  typescript: { label: 'TypeScript', mark: 'TS', color: '#3178c6' },
  node: { label: 'Node.js', mark: 'JS', color: '#68a84f' },
  figma: { label: 'Figma', mark: 'F', color: '#f26b5b' },
  python: { label: 'Python', mark: 'Py', color: '#f0c442' },
  postgres: { label: 'PostgreSQL', mark: 'Pg', color: '#78a9d2' },
  tailwind: { label: 'Tailwind CSS', mark: 'Tw', color: '#38bdf8' },
  aws: { label: 'AWS', mark: 'aws', color: '#f5a623' },
  redis: { label: 'Redis', mark: 'R', color: '#e95050' },
};

function TechIcon({ tech }: { tech: Tech }) {
  const item = techMarks[tech];
  return (
    <span aria-label={item.label} title={item.label} className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-[#081522]/70 text-[11px] font-semibold shadow-sm" style={{ color: item.color }}>
      {item.mark}
    </span>
  );
}

function ProjectCard({
  project,
  index,
  count,
  progress,
  fullScreen,
}: {
  project: Project;
  index: number;
  count: number;
  progress: MotionValue<number>;
  fullScreen: boolean;
}) {
  const step = 1 / (count - 1);
  let input: number[];
  let xOutput: string[];
  let scaleOutput: number[];
  let opacityOutput: number[];

  if (index === 0) {
    input = [0, step];
    xOutput = ['0%', '0%'];
    scaleOutput = [1, 0.82];
    opacityOutput = [1, 0];
  } else if (index === 1) {
    input = [0, step, 2 * step];
    xOutput = ['100%', '0%', '0%'];
    scaleOutput = [1, 1, 0.82];
    opacityOutput = [1, 1, 0];
  } else if (index === count - 1) {
    input = [0, (index - 1) * step, 1];
    xOutput = ['100%', '100%', '0%'];
    scaleOutput = [1, 1, 1];
    opacityOutput = [1, 1, 1];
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
        ? 'relative min-h-0 flex-1 overflow-hidden border-b border-white/15 bg-surface-sunken'
        : 'relative h-[220px] shrink-0 overflow-hidden rounded-[19px] border border-white/15 bg-surface-sunken sm:h-[250px]'}>
        <Image src={project.image} alt={project.imageAlt} fill sizes="100vw" unoptimized className="object-cover transition duration-700 group-hover:scale-[1.045]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,12,24,.08),rgba(4,12,24,.16)_42%,rgba(4,12,24,.9)),radial-gradient(ellipse_at_50%_0%,rgba(90,190,255,.25),transparent_65%)]" />
        <div aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.13)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.13)_1px,transparent_1px)] [background-size:38px_38px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <span aria-hidden="true" className="absolute left-5 top-5 h-8 w-8 rounded-tl-lg border-l border-t border-cyan-100/80 shadow-[-4px_-4px_18px_-9px_rgba(103,218,255,.9)] sm:left-8 sm:top-8" />
        <span aria-hidden="true" className="absolute right-5 top-5 h-8 w-8 rounded-tr-lg border-r border-t border-cyan-100/80 sm:right-8 sm:top-8" />
        <div className="absolute inset-x-6 top-6 flex items-center justify-between font-mono text-[10px] tracking-[.2em] text-white/75 sm:inset-x-10 sm:top-9 sm:text-xs">
          <span>02 / PROJECTS</span>
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_10px_3px_rgba(103,218,255,.8)]" /> CASE FILE {project.number}</span>
        </div>
        <span aria-hidden="true" className="absolute bottom-5 left-5 h-8 w-8 rounded-bl-lg border-b border-l border-cyan-100/80 sm:bottom-8 sm:left-8" />
        <span aria-hidden="true" className="absolute bottom-5 right-5 h-8 w-8 rounded-br-lg border-b border-r border-cyan-100/80 sm:bottom-8 sm:right-8" />
      </div>

      <div className={fullScreen
        ? 'mx-auto flex w-full max-w-[1500px] shrink-0 flex-col px-6 pb-5 pt-4 sm:px-10 sm:pb-7 sm:pt-5 lg:px-[7vw]'
        : 'flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-5 sm:pt-6'}>
        <div className="mb-2 flex items-center justify-between gap-4">
          <span className="text-[10px] font-semibold tracking-[.18em] text-foreground-muted sm:text-[11px]">{project.category}</span>
          <span className="font-mono text-xs text-foreground-subtle">/{project.number}</span>
        </div>
        <h2 className="font-display text-[27px] font-semibold tracking-[-.04em] text-foreground sm:text-[34px]">{project.name}</h2>
        <p className="mt-2 max-w-[58ch] text-sm leading-6 text-foreground-secondary sm:text-base">{project.description}</p>
        <div className="mt-4 flex items-center justify-between gap-4 sm:mt-5">
          <div className="flex gap-2" aria-label="Technology stack">{project.technologies.map((tech) => <TechIcon key={tech} tech={tech} />)}</div>
          <div className="flex shrink-0 items-center gap-3 text-foreground-secondary">
            <a href={project.repo} target="_blank" rel="noreferrer" aria-label={`${project.name} GitHub repository`} className="grid h-9 w-9 place-items-center rounded-full border border-border transition hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.7 2.5 4.31 1.77.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.53.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>
            </a>
            <a href={project.demo} target="_blank" rel="noreferrer" aria-label={`Visit ${project.name} live demo`} className="inline-flex h-9 items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3 text-xs font-medium text-foreground transition hover:border-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              Explore <span aria-hidden="true">?</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reduceMotion) return;

    const measure = () => {
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      section.style.setProperty('--projects-travel', `${viewportHeight * (projects.length - 1)}px`);
    };

    measure();
    window.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, [reduceMotion]);

  return (
    <section id="projects" ref={sectionRef} aria-label="Projects" className="relative isolate bg-background" style={{ height: reduceMotion ? 'auto' : 'calc(100svh + var(--projects-travel, 400svh))' }}>
      <div className={reduceMotion
        ? 'relative flex flex-col gap-4 py-8'
        : 'sticky top-0 z-10 flex h-svh flex-col overflow-hidden bg-background pt-[124px] sm:pt-[82px]'}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_45%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_48%)]" />
        <div className={reduceMotion ? 'relative z-10 flex w-full flex-col gap-4 px-5 sm:px-10' : 'relative z-10 flex min-h-0 flex-1 w-full'}>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.number}
              project={project}
              index={index}
              count={projects.length}
              progress={scrollYProgress}
              fullScreen={!reduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}


