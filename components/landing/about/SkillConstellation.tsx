"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ease, inView, spring } from "@/components/motion/tokens";
import Counter from "./Counter";
import RemoteIcon from "./RemoteIcon";
import { layout } from "./layout";
import type { SkillGroup } from "./metrics";

const ringRadius = 39;

const place = (index: number, count: number) => {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return { x: +(50 + Math.cos(angle) * ringRadius).toFixed(3), y: +(50 + Math.sin(angle) * ringRadius).toFixed(3) };
};

/** One group: satellites on an orbit in space, atoms on a bonded ring in the lab. */
function Cluster({ group, index, active, dimmed, onSelect }: { group: SkillGroup; index: number; active: boolean; dimmed: boolean; onSelect: () => void }) {
  const count = group.skills.length;
  const nodes = group.skills.map((_, i) => place(i, count));
  const size = Math.min(20, 205 / count);
  const turn = { animationDirection: index % 2 ? "reverse" : "normal" } as const;
  const counterTurn = { animationDirection: index % 2 ? "normal" : "reverse" } as const;

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") onSelect(); }}
      onFocus={onSelect}
      className={`about-cluster group/cluster relative cursor-pointer rounded-panel`}
    >
      <span className={`${layout.ring} block transition-opacity duration-500 ${dimmed ? "opacity-75" : ""}`}>
        <motion.span
          className="absolute inset-0 block"
          initial={{ opacity: 0, scale: 0.6, rotate: index % 2 ? 50 : -50 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={inView}
          transition={{ ...spring.heavy, stiffness: 60, delay: index * 0.12 }}
        >
          <span className="ambient-motion about-spin about-orbit absolute inset-0 block" style={turn}>
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
              <g className="about-space" stroke="var(--signal)">
                <circle cx="50" cy="50" r={ringRadius} strokeOpacity={active ? 0.75 : 0.35} strokeWidth=".6" />
                <circle cx="50" cy="50" r="25" stroke="var(--signal-alt)" strokeOpacity=".4" strokeWidth=".5" strokeDasharray="1 3" />
              </g>
              <g className="about-lab" stroke="var(--signal)" strokeOpacity={active ? 0.9 : 0.5} strokeWidth=".8">
                {count > 2 && <polygon points={nodes.map(({ x, y }) => `${x},${y}`).join(" ")} />}
                {nodes.map(({ x, y }, i) => <line key={i} x1="50" y1="50" x2={x} y2={y} strokeOpacity=".3" strokeWidth=".5" />)}
              </g>
            </svg>
            {group.skills.map((skill, i) => (
              <span key={skill._id} className="absolute block aspect-square -translate-x-1/2 -translate-y-1/2" style={{ left: `${nodes[i].x}%`, top: `${nodes[i].y}%`, width: `${size}%` }}>
                <span className="ambient-motion about-spin about-orbit block h-full w-full" style={counterTurn}>
                  <RemoteIcon name={skill.name} src={skill.image} className="h-full w-full shadow-[0_0_0_1px_var(--border),0_0_18px_-4px_var(--signal)]" />
                </span>
              </span>
            ))}
          </span>
        </motion.span>
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-[34%] w-[34%] place-items-center rounded-full border border-border-strong bg-surface font-display text-xl font-semibold transition-shadow duration-500 group-aria-pressed/cluster:shadow-glow sm:text-2xl">
            {count}
          </span>
        </span>
      </span>
      <span className={`mt-3 block text-center text-sm transition-colors duration-300 ${active ? "text-foreground" : "text-foreground-muted"}`}>{group.label}</span>
    </button>
  );
}

export default function SkillConstellation({ groups, total }: { groups: SkillGroup[]; total: number }) {
  const [selected, setSelected] = useState(0);
  const current = groups[selected] ?? groups[0];

  return (
    <div className={`panel ${layout.skills}`}>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h3 className={layout.title}>Technical skills</h3>
          <p className="mt-1 max-w-[30ch] text-sm text-foreground-muted">Grouped by where they sit in the stack.</p>
        </div>
        <p className={`${layout.hero} about-ink`}><Counter value={total} /></p>
      </div>

      {current ? (
        <>
          <div className={layout.clusters}>
            {groups.length === 4 && (
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="var(--border-strong)">
                <motion.path d="M25 22H75V75H25ZM25 22 75 75M75 22 25 75" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} whileInView={{ opacity: 0.55 }} viewport={inView} transition={{ duration: 1.6, delay: 0.7 }} />
              </svg>
            )}
            {groups.map((group, index) => (
              <Cluster key={group.id} group={group} index={index} active={index === selected} dimmed={index !== selected} onSelect={() => setSelected(index)} />
            ))}
          </div>
          <div className={layout.skillReadout} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }} className="text-[0.9375rem] leading-relaxed text-foreground-secondary">
                <strong className="font-semibold text-foreground">{current.label}: </strong>
                {current.skills.map((skill) => skill.name).join(", ")}
              </motion.p>
            </AnimatePresence>
          </div>
        </>
      ) : <p className="mt-8 text-foreground-secondary">No skills added yet.</p>}
    </div>
  );
}
