"use client";

import { useState, type PointerEvent } from "react";
import { motion, type Variants } from "motion/react";
import { ease, rise, spring, stagger } from "@/components/motion/tokens";
import { dateRange, monthYear } from "@/lib/dates";
import { SignalStrip, StatusDot } from "./Decor";
import { layout } from "./layout";
import type { AboutMetrics, GrowthPoint, TimelineLane } from "./metrics";

const once = { once: true, amount: 0.4 } as const;
const draw: Variants = {
  hidden: { clipPath: "inset(-5% 100% -5% 0%)" },
  visible: { clipPath: "inset(-5% 0% -5% 0%)", transition: { duration: 2.2, ease: [0.45, 0, 0.2, 1] } },
};
const month = (at: number) => monthYear(new Date(at).toISOString());

/** Monotone cubic through the points: smooth, and never overshoots a value. */
function smoothPath(points: Array<{ x: number; y: number }>) {
  const n = points.length;
  if (n === 0) return "";
  const slope = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x || 1));
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0] ?? 0;
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return points.reduce((path, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const q = points[i - 1];
    const h = (p.x - q.x) / 3;
    return `${path}C${q.x + h} ${q.y + tangent[i - 1] * h} ${p.x - h} ${p.y - tangent[i] * h} ${p.x} ${p.y}`;
  }, "");
}

function GrowthChart({ growth, today }: { growth: GrowthPoint[]; today: number }) {
  const [active, setActive] = useState(growth.length - 1);
  const start = growth[0].at;
  const span = Math.max(1, today - start);
  const top = Math.max(5, Math.ceil((growth[growth.length - 1].total + 1) / 5) * 5);
  const step = top > 20 ? Math.ceil(top / 20) * 5 : 5;
  const ticks = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step);
  const points = growth.map((point) => ({ ...point, x: ((point.at - start) / span) * 100, y: 100 - (point.total / top) * 100 }));
  const line = smoothPath([...points, { x: 100, y: points[points.length - 1].y }]);
  const current = points[active];

  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    setActive(points.reduce((best, point, i) => (Math.abs(point.x - x) < Math.abs(points[best].x - x) ? i : best), 0));
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:min-h-[4.75rem] sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div>
          <h4 className={layout.title}>Technologies put to use</h4>
          <p className="mt-1 max-w-[38ch] text-sm text-foreground-muted">Running total across listed projects and roles.</p>
        </div>
        <div aria-live="polite" className="min-h-[4.75rem] text-sm sm:max-w-[46%] sm:text-right">
          <p className="text-foreground-secondary"><strong className="font-display text-xl font-semibold text-foreground">{current.total}</strong> by {month(current.at)}</p>
          <p className="mt-1 text-[0.8125rem] leading-snug text-foreground-muted">{current.added.length ? `Added ${current.added.join(", ")}` : `Reused the existing stack in ${current.sources.join(", ")}`}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-[1.75rem_minmax(0,1fr)]">
        <div aria-hidden="true" className="relative text-xs tabular-nums text-foreground-muted">
          {ticks.map((tick) => <span key={tick} className="absolute -translate-y-1/2" style={{ top: `${100 - (tick / top) * 100}%` }}>{tick}</span>)}
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={once} className={`relative touch-pan-y ${layout.plot}`} onPointerMove={track} onPointerDown={track}>
          {ticks.map((tick) => <i key={tick} aria-hidden="true" className="absolute inset-x-0 h-px bg-border" style={{ top: `${100 - (tick / top) * 100}%` }} />)}
          {/* Driven by the plot: an element clipped to nothing never counts as in view. */}
          <motion.div aria-hidden="true" className="absolute inset-0" variants={draw}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="about-growth-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--signal)" stopOpacity=".34" />
                  <stop offset="1" stopColor="var(--signal-alt)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${line}V100H0Z`} fill="url(#about-growth-fill)" />
              <path d={line} stroke="var(--signal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <i className="ambient-motion about-sweep absolute inset-y-0 left-0 w-full"><b className="block h-full w-16 bg-gradient-to-r from-transparent to-primary/15" /></i>
          </motion.div>
          <motion.i aria-hidden="true" className="absolute inset-y-0 w-px bg-border-strong" initial={false} animate={{ left: `${current.x}%` }} transition={spring.snappy} />
          {points.map((point, index) => (
            <button
              key={point.at}
              type="button"
              aria-label={`${month(point.at)}: ${point.total} technologies. ${point.sources.join(", ")}`}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              className="absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
            >
              <motion.i initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ ...spring.snappy, delay: 0.25 + (point.x / 100) * 1.5 }} className="block">
                <i className={`block h-2.5 w-2.5 rounded-full border-2 border-surface bg-signal box-content transition-transform duration-300 ${index === active ? "scale-150" : ""}`} />
              </motion.i>
            </button>
          ))}
        </motion.div>
        <span />
        <div aria-hidden="true" className="mt-3 flex justify-between text-xs text-foreground-muted"><span>{month(start)}</span><span>{month(today)}</span></div>
      </div>
    </>
  );
}

function Signals({ metrics, hasResume, studying }: { metrics: AboutMetrics; hasResume: boolean; studying: boolean }) {
  const role = metrics.currentRoles[0];
  const signals = [
    role && { label: "Current role", value: role.position, active: true },
    studying && { label: "University", value: "In progress", active: true },
    metrics.projectCount > 0 && { label: "Live demos", value: `${metrics.liveProjects} of ${metrics.projectCount}`, active: false, level: metrics.liveProjects / metrics.projectCount },
    metrics.projectCount > 0 && { label: "Source on GitHub", value: `${metrics.openRepositories} of ${metrics.projectCount}`, active: false, level: metrics.openRepositories / metrics.projectCount },
    hasResume && { label: "Resume", value: "Ready to download", active: false },
  ].filter((signal) => !!signal);

  return (
    <>
      <h4 className={layout.title}>Status</h4>
      <motion.ul initial="hidden" whileInView="visible" viewport={once} variants={stagger(0.1, 0.2)} className="mt-4 list-none">
        {signals.map((signal) => (
          <motion.li key={signal.label} variants={rise} className="relative flex min-h-[3.5rem] items-center gap-3 border-b border-border py-2 text-sm last:border-0">
            <StatusDot active={signal.active} />
            <span className="text-foreground-muted">{signal.label}</span>
            <span className="ml-auto text-right text-foreground">{signal.value}</span>
            {"level" in signal && signal.level !== undefined && (
              <motion.i aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-signal" initial={{ scaleX: 0 }} whileInView={{ scaleX: signal.level }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.4, ease }} />
            )}
          </motion.li>
        ))}
      </motion.ul>
    </>
  );
}

function WorkTimeline({ lanes, today }: { lanes: TimelineLane[]; today: number }) {
  const start = lanes[0].start;
  const end = Math.max(today, ...lanes.map((lane) => lane.end));
  const at = (value: number) => ((value - start) / Math.max(1, end - start)) * 100;

  return (
    <>
      <h4 className={layout.title}>Build timeline</h4>
      <p className="mt-1 text-sm text-foreground-muted">When each project and role ran.</p>
      <div className="relative mt-5">
        <div aria-hidden="true" className="absolute inset-y-0 left-[7.25rem] right-0 sm:left-[10.75rem]">
          {[0, 25, 50, 75, 100].map((x) => <i key={x} className="absolute inset-y-0 w-px bg-border" style={{ left: `${x}%` }} />)}
        </div>
        <ul className="relative list-none">
          {lanes.map((lane, index) => {
            const left = at(lane.start);
            return (
              <li key={lane.id} className={`group/lane ${layout.lane}`} title={dateRange(lane.timeline)}>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm text-foreground-secondary transition-colors group-hover/lane:text-foreground">{lane.name}</span>
                  <span className="block truncate text-xs text-foreground-muted">{lane.kind}<span className="sr-only">, {dateRange(lane.timeline)}</span></span>
                </span>
                <span aria-hidden="true" className="relative h-full">
                  <span className="absolute top-1/2 h-3 -translate-y-1/2" style={{ left: `${left}%`, width: `max(0.75rem, ${at(lane.end) - left}%)` }}>
                    <motion.i className={`about-bar block h-full origin-left transition-[filter] duration-300 group-hover/lane:brightness-125 ${lane.timeline.isCurrent ? "rounded-l" : "rounded"}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.2 + index * 0.13, ease }} />
                    {lane.timeline.isCurrent && <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-surface p-0.5"><StatusDot active /></span>}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden="true" className="ml-[7.25rem] mt-2 flex justify-between text-xs text-foreground-muted sm:ml-[10.75rem]"><span>{month(start)}</span><span>{end === today ? "Today" : month(end)}</span></div>
    </>
  );
}

function StackUsage({ usage, projectCount }: { usage: AboutMetrics["usage"]; projectCount: number }) {
  return (
    <>
      <h4 className={layout.title}>Most used in projects</h4>
      <p className="mt-1 text-sm text-foreground-muted">Out of {projectCount} {projectCount === 1 ? "project" : "projects"}.</p>
      <ul className="mt-5 list-none">
        {usage.map(({ label, count }, row) => (
          <li key={label} className={`group/use text-sm ${layout.usageRow}`}>
            <span className="truncate text-foreground-secondary transition-colors group-hover/use:text-foreground">{label}</span>
            {/* The row triggers its cells: a cell scaled to zero can miss the viewport check. */}
            <motion.span aria-hidden="true" initial="hidden" whileInView="visible" viewport={{ once: true }} className="flex h-2.5 gap-0.5">
              {Array.from({ length: projectCount }, (_, i) => (
                <span key={i} className="h-full flex-1 overflow-hidden rounded-sm bg-primary/15">
                  {i < count && <motion.i className="block h-full origin-left bg-signal" variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 0.45, delay: 0.25 + row * 0.07 + i * 0.16, ease } } }} />}
                </span>
              ))}
            </motion.span>
            <span className="text-right tabular-nums text-foreground">{count}<span className="sr-only"> of {projectCount}</span></span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Diagnostics({ metrics, hasResume, studying }: { metrics: AboutMetrics; hasResume: boolean; studying: boolean }) {
  return (
    <motion.section
      aria-labelledby="diagnostics-title"
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 1.3, ease }}
      className={`panel ${layout.diagnostics}`}
    >
      <div aria-hidden="true" className="about-grid pointer-events-none absolute inset-0" />
      <header className="relative flex min-h-[73px] items-center gap-6 border-b border-border px-5 py-4 sm:px-8">
        <h3 id="diagnostics-title" className="shrink-0 text-xl font-semibold tracking-[-0.03em]">System diagnostics</h3>
        <SignalStrip className="ml-auto w-full max-w-[420px]" />
      </header>
      <div className={`relative ${layout.diagnosticsGrid}`}>
        <div className={layout.cellGrowth}>{metrics.growth.length > 0 ? <GrowthChart growth={metrics.growth} today={metrics.today} /> : <p className="text-foreground-secondary">No projects or roles added yet.</p>}</div>
        <div className={layout.cellSignals}><Signals metrics={metrics} hasResume={hasResume} studying={studying} /></div>
        {metrics.lanes.length > 0 && <div className={layout.cellTimeline}><WorkTimeline lanes={metrics.lanes} today={metrics.today} /></div>}
        {metrics.usage.length > 0 && <div className={layout.cellUsage}><StackUsage usage={metrics.usage} projectCount={metrics.projectCount} /></div>}
      </div>
    </motion.section>
  );
}
