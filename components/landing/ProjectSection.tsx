
"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { PortfolioProject } from "@/features/portfolioTypes";

type Project = PortfolioProject & { number: string };

function projectDateRange(project: Project) {
  const start = new Date(project.timeline.startDate).toLocaleDateString(
    undefined,
    { month: "short", year: "numeric" }
  );

  const end = project.timeline.isCurrent
    ? "Present"
    : project.timeline.endDate
      ? new Date(project.timeline.endDate).toLocaleDateString(
          undefined,
          { month: "short", year: "numeric" }
        )
      : "Date not set";

  return `${start} - ${end}`;
}

/* Automatically detects the image's actual aspect ratio. */
function ProjectPreview({
  src,
  name,
  reduceMotion,
}: {
  src: string;
  name: string;
  reduceMotion: boolean;
}) {
  const [aspectRatio, setAspectRatio] = useState(16 / 10);

  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ perspective: "1400px" }}
    >
      <motion.div
        className="relative overflow-hidden rounded-xl border border-white/20 bg-[#081522]/80 shadow-[0_15px_45px_rgba(0,0,0,.35)]"
        style={{
          width: "min(100%, 560px)",
          aspectRatio,
          maxHeight: "100%",
          maxWidth: "100%",
          transformStyle: "preserve-3d",

          // Initially tilted slightly to the right.
          rotateY: reduceMotion ? 0 : 9,
          rotateX: reduceMotion ? 0 : 2,
        }}
        whileHover={
          reduceMotion
            ? undefined
            : {
                rotateY: 0,
                rotateX: 0,
                transition: {
                  type: "spring",
                  stiffness: 160,
                  damping: 18,
                },
              }
        }
      >
        <Image
          src={src}
          alt={`${name} project preview`}
          fill
          unoptimized
          sizes="(max-width: 767px) 92vw, 48vw"
          className="object-contain"
          onLoad={(event) => {
            const image = event.currentTarget;

            if (image.naturalWidth && image.naturalHeight) {
              setAspectRatio(
                image.naturalWidth / image.naturalHeight
              );
            }
          }}
        />
      </motion.div>
    </div>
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
  const reduceMotion = Boolean(useReducedMotion());
  const imageUrl = project.image?.file_url;
  const hasImage = Boolean(imageUrl);

  const step = count > 1 ? 1 / (count - 1) : 1;

  let input: number[];
  let xOutput: string[];
  let scaleOutput: number[];
  let opacityOutput: number[];

  if (count === 1) {
    input = [0, 1];
    xOutput = ["0%", "0%"];
    scaleOutput = [1, 1];
    opacityOutput = [1, 1];
  } else if (index === 0) {
    input = [0, step];
    xOutput = ["0%", "0%"];
    scaleOutput = [1, 0.82];
    opacityOutput = [1, 0];
  } else if (index === count - 1) {
    if (index === 1) {
      input = [0, 1];
      xOutput = ["100%", "0%"];
      scaleOutput = [1, 1];
      opacityOutput = [1, 1];
    } else {
      input = [0, (index - 1) * step, 1];
      xOutput = ["100%", "100%", "0%"];
      scaleOutput = [1, 1, 1];
      opacityOutput = [1, 1, 1];
    }
  } else if (index === 1) {
    input = [0, step, 2 * step];
    xOutput = ["100%", "0%", "0%"];
    scaleOutput = [1, 1, 0.82];
    opacityOutput = [1, 1, 0];
  } else {
    input = [
      0,
      (index - 1) * step,
      index * step,
      (index + 1) * step,
    ];

    xOutput = ["100%", "100%", "0%", "0%"];
    scaleOutput = [1, 1, 1, 0.82];
    opacityOutput = [1, 1, 1, 0];
  }

  const x = useTransform(progress, input, xOutput);
  const scale = useTransform(progress, input, scaleOutput);
  const opacity = useTransform(progress, input, opacityOutput);

  return (
    <motion.article
      aria-label={`${project.name} project`}
      style={{
        x: fullScreen ? x : undefined,
        scale: fullScreen ? scale : undefined,
        opacity: fullScreen ? opacity : undefined,
        zIndex: index + 1,
        willChange: fullScreen ? "transform, opacity" : "auto",
      }}
      className={
        fullScreen
          ? "group absolute inset-0 flex h-full w-full flex-col overflow-hidden border-y border-border bg-surface/95 shadow-[0_18px_65px_rgba(0,0,0,.25)] md:flex-row"
          : "group relative flex min-h-0 w-full shrink-0 flex-col overflow-hidden rounded-[22px] border border-border bg-surface/95 p-3 shadow-panel sm:p-4 md:flex-row"
      }
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(4,12,24,.08),rgba(4,12,24,.16)_42%,rgba(4,12,24,.9)),radial-gradient(ellipse_at_50%_0%,rgba(90,190,255,.12),transparent_65%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.13)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.13)_1px,transparent_1px)] [background-size:38px_38px]"
      />

      {/* Project image */}
      {hasImage && imageUrl && (
        <div
          className={
            fullScreen
              ? "relative z-10 flex h-[48%] min-h-0 w-full shrink-0 items-center justify-center px-3 py-3 md:h-full md:w-[48%] md:px-6 md:py-6"
              : "relative z-10 flex h-[min(55vw,380px)] min-h-[230px] w-full shrink-0 items-center justify-center px-2 py-5 sm:h-[380px] sm:px-5 md:h-auto md:w-[48%] md:min-h-[400px] md:px-6 md:py-6"
          }
        >
          <ProjectPreview
            src={imageUrl}
            name={project.name}
            reduceMotion={reduceMotion}
          />
        </div>
      )}

      {/* Project information */}
      <div
        className={`relative z-10 flex min-w-0 flex-col justify-center ${
          fullScreen
            ? "min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-6 lg:px-[5vw] md:px-7"
            : `min-h-0 flex-1 px-3 py-5 sm:px-5 sm:py-6 ${
                hasImage
                  ? "items-start text-left md:justify-center"
                  : "w-full items-center text-center sm:px-12 lg:px-[12vw]"
              }`
        }`}
      >
        {/* Project metadata */}
        <div className="mb-2 flex w-full items-center justify-between gap-2">
          <span className="min-w-0 text-[9px] font-semibold tracking-[.12em] text-foreground-muted sm:text-[11px] sm:tracking-[.18em]">
            {project.short_description}
          </span>

          <span className="shrink-0 font-mono text-[10px] text-foreground-subtle sm:text-xs">
            /{project.number}
          </span>
        </div>

        {/* Project title */}
        <h2 className="w-full break-words font-display text-2xl font-semibold leading-tight tracking-[-.04em] text-foreground sm:text-3xl lg:text-4xl">
          {project.name}
        </h2>

        {/* Description */}
        <p className="mt-3 w-full whitespace-pre-line break-words text-xs leading-6 text-foreground-secondary sm:mt-4 sm:text-sm sm:leading-6 lg:text-base">
          {project.description}
        </p>

        {/* Timeline */}
        <p className="mt-4 font-mono text-[10px] tracking-wide text-foreground-muted sm:text-xs">
          {projectDateRange(project)}
        </p>

        {/* Technologies and links */}
        <div className="mt-5 flex w-full flex-col gap-4 sm:mt-6">
          {/* Technology stack */}
          <div
            className={`flex flex-wrap gap-1.5 sm:gap-2 ${
              !hasImage ? "justify-center" : ""
            }`}
            aria-label="Technology stack"
          >
            {project.tech_stack.map((tech, techIndex) => (
              <span
                key={`${tech.tech}-${techIndex}`}
                title={tech.tech}
                className="inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-white/20 bg-[#081522]/70 px-2 py-1 text-[9px] text-surface shadow-sm dark:text-foreground sm:min-h-9 sm:gap-2 sm:rounded-xl sm:px-2.5 sm:text-[11px]"
              >
                {tech.images && (
                  <img
                    src={tech.images}
                    alt=""
                    className="h-3.5 w-3.5 object-contain sm:h-5 sm:w-5"
                  />
                )}

                {tech.tech}
              </span>
            ))}
          </div>

          {/* Project links */}
          <div
            className={`flex flex-wrap items-center gap-2 sm:gap-3 ${
              !hasImage ? "justify-center" : ""
            }`}
          >
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.name} GitHub repository`}
                className="grid h-9 w-9 place-items-center rounded-full border border-border text-foreground-secondary transition hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                >
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.7 2.5 4.31 1.77.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.12 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.53.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
              </a>
            )}

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.name} live demo`}
                className="group/link inline-flex h-9 items-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-4 text-[11px] font-semibold text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.08)] transition-all duration-300 hover:border-cyan-300/70 hover:bg-cyan-400/20 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:h-10 sm:rounded-xl sm:text-xs"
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
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 17 17 7M8 7h9v9"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Decorative project identifier */}
        <div className="mt-6 hidden border-t border-border/60 pt-3 sm:block">
          <span className="font-mono text-[9px] tracking-[.2em] text-foreground-subtle">
            SAN STATION / PROJECT ARCHIVE / {project.number}
          </span>
        </div>
      </div>

      {/* Card corner decorations */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-20 h-6 w-6 rounded-tl-lg border-l border-t border-cyan-100/80 shadow-[-4px_-4px_18px_-9px_rgba(103,218,255,.9)] sm:left-6 sm:top-6 sm:h-8 sm:w-8"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 z-20 h-6 w-6 rounded-tr-lg border-r border-t border-cyan-100/80 sm:right-6 sm:top-6 sm:h-8 sm:w-8"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 h-6 w-6 rounded-bl-lg border-b border-l border-cyan-100/80 sm:bottom-6 sm:left-6 sm:h-8 sm:w-8"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 h-6 w-6 rounded-br-lg border-b border-r border-cyan-100/80 sm:bottom-6 sm:right-6 sm:h-8 sm:w-8"
      />
    </motion.article>
  );
}

export default function ProjectSection({
  projects: storedProjects,
}: {
  projects: PortfolioProject[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  // Below 768px, use normal page scrolling instead of sticky transitions.
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const updateScreenSize = () => {
      setIsSmallScreen(mediaQuery.matches);
    };

    updateScreenSize();

    mediaQuery.addEventListener("change", updateScreenSize);

    return () => {
      mediaQuery.removeEventListener("change", updateScreenSize);
    };
  }, []);

  const fullScreen = !reduceMotion && !isSmallScreen;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const projects = storedProjects.map((project, index) => ({
    ...project,
    number: String(index + 1).padStart(2, "0"),
  }));

  // Desktop only: calculate the sticky section's scroll height.
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    if (!fullScreen) {
      section.style.height = "auto";
      return;
    }

    const measure = () => {
      const viewportHeight =
        window.visualViewport?.height ?? window.innerHeight;

      const navOffset = window.innerWidth < 640 ? 76 : 48;

      const panelHeight = Math.max(300, viewportHeight - navOffset);

      section.style.height = `${
        panelHeight * projects.length + navOffset
      }px`;
    };

    measure();

    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);

    return () => {
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [projects.length, fullScreen]);

  if (projects.length === 0) {
    return (
      <section
        id="projects"
        ref={sectionRef}
        aria-labelledby="projects-title"
        className="relative isolate bg-background px-5 py-16 sm:px-10"
      >
        <h2
          id="projects-title"
          className="font-display text-3xl font-semibold tracking-[-.04em] text-foreground"
        >
          Projects
        </h2>

        <p className="mt-5 text-foreground-secondary">
          No projects currently.
        </p>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-label="Projects"
      className="relative isolate bg-background"
      style={{ height: fullScreen ? undefined : "auto" }}
    >
      {/* Project viewport */}
      <div
        className={
          fullScreen
            ? "sticky top-[76px] z-10 flex h-[calc(100svh-76px)] flex-col overflow-hidden bg-background sm:top-[48px] sm:h-[calc(100svh-48px)]"
            : "relative flex w-full flex-col gap-5 bg-background px-3 py-8 sm:gap-7 sm:px-6 md:px-8"
        }
      >
        {/* Background atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_45%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_48%)]"
        />

        {/* Project cards */}
        <div
          className={
            fullScreen
              ? "relative z-10 flex min-h-0 w-full flex-1"
              : "relative z-10 flex w-full flex-col gap-5 sm:gap-7"
          }
        >
          {projects.map((project, index) => (
            <ProjectCard
              key={project._id}
              project={project}
              index={index}
              count={projects.length}
              progress={scrollYProgress}
              fullScreen={fullScreen}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
