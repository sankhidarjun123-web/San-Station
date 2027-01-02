/**
 * Ornament that belongs to one theme. Both versions are in the DOM and are
 * cross-faded by --lab, so they morph with the theme switch.
 */

const wave = (phase: number, width = 600, period = 120, amplitude = 15) => {
  const steps = width / 10;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = i * 10;
    return `${i ? "L" : "M"}${x} ${(20 + Math.sin((x / period) * Math.PI * 2 + phase) * amplitude).toFixed(2)}`;
  }).join("");
};
const strandA = wave(0);
const strandB = wave(Math.PI);
const rungs = Array.from({ length: 60 }, (_, i) => {
  const x = i * 10 + 5;
  const y = Math.sin((x / 120) * Math.PI * 2) * 15;
  return { x, top: +(20 + y).toFixed(2), bottom: +(20 - y).toFixed(2) };
});

/** Carrier wave in space, a turning DNA strand in the lab. */
export function SignalStrip({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`about-fade-x relative h-10 overflow-hidden ${className}`}>
      <svg viewBox="0 0 600 40" className="ambient-motion about-strip absolute inset-y-0 left-0 h-10 w-[600px] max-w-none" fill="none">
        <g className="about-lab" stroke="var(--border-strong)">
          {rungs.map((rung) => <line key={rung.x} x1={rung.x} x2={rung.x} y1={rung.top} y2={rung.bottom} />)}
        </g>
        <path d={strandA} stroke="var(--signal)" strokeWidth="1.6" />
        <path d={strandB} stroke="var(--signal-alt)" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

/** Orbits in space, a fused-ring molecule in the lab. */
export function Emblem({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className={`pointer-events-none absolute ${className}`} fill="none">
      <g className="about-space" stroke="var(--signal-alt)">
        {[60, 110, 160, 198].map((r, i) => (
          <g key={r} className="ambient-motion about-spin" style={{ animationDuration: `${50 + i * 26}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
            <circle cx="200" cy="200" r={r} strokeOpacity=".3" strokeDasharray={i % 2 ? "2 9" : undefined} />
            <circle cx={200 + r} cy="200" r={i % 2 ? 3 : 4.5} fill="var(--signal)" stroke="none" />
          </g>
        ))}
      </g>
      <g className="about-lab" stroke="var(--signal)" strokeOpacity=".4" strokeWidth="1.5">
        <g className="ambient-motion about-spin" style={{ animationDuration: "120s" }}>
          <path d="M200 120 269 160V240L200 280 131 240V160ZM269 160 338 120M269 240 338 280M131 240 62 280M131 160 62 120M200 280V360M200 134 257 167M257 233 200 266M143 233V167" />
          {[[200, 120], [269, 160], [269, 240], [200, 280], [131, 240], [131, 160], [338, 120], [338, 280], [62, 280], [62, 120], [200, 360]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i > 5 ? 9 : 6} fill={i % 3 ? "var(--surface)" : "var(--signal)"} fillOpacity={i % 3 ? 1 : 0.55} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** Status dot: pulses only when the state is ongoing. */
export function StatusDot({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="relative grid h-2.5 w-2.5 shrink-0 place-items-center">
      {active && <i className="ambient-motion about-ping absolute inset-0 rounded-full bg-success" />}
      <i className={`relative h-2 w-2 rounded-full ${active ? "bg-success" : "bg-foreground-subtle"}`} />
    </span>
  );
}
