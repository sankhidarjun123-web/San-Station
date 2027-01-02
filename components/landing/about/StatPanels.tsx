"use client";

import Link from "next/link";
import { motion } from "motion/react";
import Tilt from "@/components/motion/Tilt";
import { ease, inView, spring } from "@/components/motion/tokens";
import { monthYear } from "@/lib/dates";
import Counter from "./Counter";
import { layout } from "./layout";
import type { AboutMetrics } from "./metrics";

const enter = (delay = 0) => ({
  initial: { opacity: 0, y: 46, scale: 0.97 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: inView,
  transition: { ...spring.heavy, delay },
});

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 ${className}`}><path d="M7 17 17 7M8 7h9v9" /></svg>
);

function ProjectsPanel({ metrics }: { metrics: AboutMetrics }) {
  const largest = Math.max(1, ...metrics.projectSizes.map(({ size }) => size));

  return (
    <motion.div {...enter()} className="col-span-2">
      <Tilt max={2.5} className={`panel ${layout.projects}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className={layout.title}>Projects</h3>
            <p className="mt-1 text-sm text-foreground-muted">{metrics.completedProjects} completed, {metrics.liveProjects} with a live demo</p>
          </div>
          <p className={`${layout.hero} about-ink`}><Counter value={metrics.projectCount} /></p>
        </div>
        {metrics.projectSizes.length > 0 && (
          <>
            <p className="mt-7 text-[0.8125rem] text-foreground-muted">Technologies used in each</p>
            <ul className="mt-2 list-none">
              {metrics.projectSizes.map((project, index) => (
                <li key={project.id} className="group/row grid h-9 grid-cols-[7.5rem_minmax(0,1fr)_1.5rem] items-center gap-3 text-sm">
                  <span className="truncate text-foreground-secondary transition-colors group-hover/row:text-foreground" title={project.name}>{project.name}</span>
                  <span aria-hidden="true" className="h-2">
                    <motion.i className="about-bar block h-full origin-left rounded-r" style={{ width: `${(project.size / largest) * 100}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.3, delay: 0.25 + index * 0.09, ease }} />
                  </span>
                  <span className="text-right tabular-nums text-foreground">{project.size}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <Link href="/#projects" className="trace-link mt-5 inline-block text-sm text-foreground-accent">See the projects</Link>
      </Tilt>
    </motion.div>
  );
}

const arc = "M21.7 78.3A40 40 0 1 1 78.3 78.3";

function CgpaGauge({ value }: { value: number }) {
  const level = value / 10;
  return (
    <motion.div {...enter(0.08)}>
      <Tilt max={5} className={`panel group/gauge ${layout.tile}`}>
        <h3 className={layout.title}>CGPA</h3>
        <div className="relative mx-auto w-full max-w-[168px]">
          <svg aria-hidden="true" viewBox="0 0 100 88" className="block w-full overflow-visible" fill="none">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={i} x1="50" y1="1" x2="50" y2={i % 5 ? 4 : 6} stroke="var(--border-strong)" strokeWidth="1" transform={`rotate(${-135 + i * 27} 50 50)`} />
            ))}
            <path d={arc} stroke="color-mix(in srgb, var(--signal) 20%, transparent)" strokeWidth="5" strokeLinecap="round" />
            <motion.path d={arc} stroke="var(--signal)" strokeWidth="5" strokeLinecap="round" className="transition-[stroke-width] duration-500 group-hover/gauge:[stroke-width:7]" initial={{ pathLength: 0 }} whileInView={{ pathLength: level }} viewport={{ once: true }} transition={{ duration: 1.9, delay: 0.2, ease }} />
          </svg>
          <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 aspect-square" initial={{ rotate: -135 }} whileInView={{ rotate: -135 + level * 270 }} viewport={{ once: true }} transition={{ duration: 1.9, delay: 0.2, ease }}>
            <i className="absolute left-1/2 top-[10%] box-content h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-foreground" />
          </motion.span>
          <p className="absolute inset-x-0 top-[38%] text-center font-display text-[clamp(1.7rem,2.5vw,2.25rem)] font-semibold leading-none tracking-[-0.05em]"><Counter value={value} decimals={2} /></p>
          <p className="absolute inset-x-0 bottom-0 text-center text-[0.8125rem] text-foreground-muted">out of 10</p>
        </div>
      </Tilt>
    </motion.div>
  );
}

function ExperienceTile({ metrics }: { metrics: AboutMetrics }) {
  const { tenureMonths, firstRole } = metrics;
  if (!firstRole) return null;
  const inYears = tenureMonths >= 12;
  const value = inYears ? Math.floor((tenureMonths / 12) * 10) / 10 : tenureMonths;
  const unit = inYears ? "years" : tenureMonths === 1 ? "month" : "months";

  return (
    <motion.div {...enter(0.16)}>
      <Tilt max={5} className={`panel group/tenure overflow-hidden ${layout.tile}`}>
        <h3 className={layout.title}>Experience</h3>
        <svg aria-hidden="true" viewBox="0 0 200 200" fill="none" stroke="var(--signal)" className="pointer-events-none absolute -right-16 top-2 h-44 w-44">
          {[30, 55, 80].map((r, i) => <circle key={r} cx="100" cy="100" r={r} className="ambient-motion about-beacon" style={{ animationDelay: `${i * 0.45}s` }} />)}
          <circle cx="100" cy="100" r="6" fill="var(--signal)" stroke="none" />
        </svg>
        <div className="relative">
          <p className={layout.figure}>{value > 0 ? <Counter value={value} decimals={inYears ? 1 : 0} /> : "New"}</p>
          <p className="mt-2 text-sm text-foreground">{value > 0 ? `${unit} in industry` : "in industry"}</p>
          <p className="mt-1 text-[0.8125rem] text-foreground-muted">Since {monthYear(firstRole.timeline.startDate)}</p>
        </div>
      </Tilt>
    </motion.div>
  );
}

function LeetCodeLink({ url }: { url: string }) {
  const handle = url.match(/leetcode\.com\/(?:u\/)?([^/?#]+)/i)?.[1];
  return (
    <motion.a {...enter(0.1)} whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} href={url} target="_blank" rel="noreferrer" className={`panel group/leet block overflow-hidden ${layout.leetcode}`}>
      <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-primary/20 to-transparent transition-transform duration-700 ease-cinematic group-hover/leet:scale-x-100" />
      <span className={`relative ${layout.leetcodeBody}`}>
        <svg aria-hidden="true" viewBox="0 0 48 48" className="h-12 w-12 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {["M17 13 6 24l11 11", "M31 13l11 11-11 11", "M28 8 20 40"].map((d, i) => (
            <motion.path key={d} d={d} initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.3 + i * 0.2, ease }} />
          ))}
        </svg>
        <span className="min-w-0 flex-1">
          <strong className="block text-base font-semibold tracking-[-0.015em]">LeetCode</strong>
          <span className="mt-1 block truncate text-sm text-foreground-muted">{handle ? `See what ${handle} has solved` : "See my solved problems"}</span>
        </span>
        <Arrow className="shrink-0 text-foreground-accent transition-transform duration-500 ease-cinematic group-hover/leet:-translate-y-1 group-hover/leet:translate-x-1" />
      </span>
    </motion.a>
  );
}

export default function StatPanels({ metrics, leetcodeUrl }: { metrics: AboutMetrics; leetcodeUrl?: string }) {
  return (
    <div className={layout.side}>
      <ProjectsPanel metrics={metrics} />
      {metrics.cgpa !== null && <CgpaGauge value={metrics.cgpa} />}
      <ExperienceTile metrics={metrics} />
      {leetcodeUrl && <LeetCodeLink url={leetcodeUrl} />}
    </div>
  );
}
