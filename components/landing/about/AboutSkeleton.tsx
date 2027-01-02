import { layout } from "./layout";

const Bar = ({ className = "" }: { className?: string }) => <span className={`skeleton-shimmer block rounded-md ${className}`} />;

/** A line of text: the box has the real line height, the bar its x-height. */
const Line = ({ box, bar }: { box: string; bar: string }) => <span className={`flex items-center ${box}`}><Bar className={bar} /></span>;

const Title = ({ width = "w-36", note = "w-52" }: { width?: string; note?: string }) => (
  <div>
    <Line box="h-6" bar={`h-4 ${width}`} />
    <Line box="mt-1 h-5" bar={`h-3 max-w-full ${note}`} />
  </div>
);

const Ring = ({ nodes }: { nodes: number }) => (
  <div>
    <div className={layout.ring}>
      <span className="absolute inset-[11%] rounded-full border border-border" />
      {Array.from({ length: nodes }, (_, i) => {
        const angle = (i / nodes) * Math.PI * 2 - Math.PI / 2;
        return <span key={i} className="skeleton-shimmer absolute aspect-square w-[20%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${(50 + Math.cos(angle) * 39).toFixed(2)}%`, top: `${(50 + Math.sin(angle) * 39).toFixed(2)}%` }} />;
      })}
      <Bar className="absolute inset-[33%] rounded-full!" />
    </div>
    <Line box="mt-3 h-5" bar="mx-auto h-3 w-24" />
  </div>
);

/** The dashboard before its data arrives, built on the same layout classes. */
export default function AboutSkeleton() {
  return (
    <div aria-hidden="true" className={layout.section}>
      <div className={layout.grid}>
        <div className={`panel ${layout.identity}`}>
          <div className={layout.topBar}><Bar className="h-3 w-32" /><Bar className="h-8 w-24 rounded-control!" /></div>
          <div className={layout.identityBody}>
            <div className={layout.portrait}>
              <div className="skeleton-shimmer aspect-[4/3] w-full rounded-panel border border-border" />
              <Line box="mt-4 h-4" bar="mx-auto h-2.5 w-28" />
            </div>
            <div>
              <div className={layout.heading}>
                {["w-[55%]", "w-[75%]"].map((w) => <span key={w} className="flex h-[1.195em] items-center"><Bar className={`h-[.72em] ${w}`} /></span>)}
              </div>
              <Line box="mt-5 h-7" bar="h-4 w-44" />
              <div className={layout.contacts}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className={layout.contact}>
                    <Bar className="h-6 w-6 shrink-0" />
                    <div className="w-full"><Line box="h-[1.1875rem]" bar="h-3 w-3/5" /><Line box="mt-1 h-5" bar="h-2.5 w-1/4" /></div>
                  </div>
                ))}
              </div>
              <div className="flex gap-7 border-t border-border pt-6">{[0, 1, 2].map((i) => <Line key={i} box="h-6" bar="h-3 w-16" />)}</div>
            </div>
          </div>
        </div>

        <div className={layout.intro}>
          <div className={layout.lead}>{["w-full", "w-[94%]", "w-2/3"].map((w) => <span key={w} className="flex h-[1.475em] items-center"><Bar className={`h-[.62em] ${w}`} /></span>)}</div>
          <div className={layout.body}>{["w-full", "w-[96%]", "w-full", "w-[92%]", "w-full", "w-[94%]", "w-full", "w-[90%]", "w-full", "w-[95%]", "w-full", "w-[92%]", "w-3/4"].map((w, i) => <span key={i} className={`h-[1.75em] ${i > 6 ? "flex sm:hidden" : "flex"} items-center`}><Bar className={`h-[.7em] ${w}`} /></span>)}</div>
        </div>

        <div className={`panel ${layout.focus}`}>
          <div>
            <Line box="h-6" bar="h-4 w-28" />
            {[0, 1].map((i) => (
              <div key={i} className="mt-5 flex items-center gap-4">
                <Bar className="h-12 w-12 shrink-0 rounded-full!" />
                <div className="w-full"><Line box="h-6" bar="h-4 w-3/5" /><Line box="mt-0.5 h-5" bar="h-3 w-4/5" /></div>
              </div>
            ))}
          </div>
          <div><Line box="h-6" bar="h-4 w-28" /><div className="mt-4 flex flex-wrap gap-2.5">{["w-[7.5rem]", "w-[6.25rem]", "w-[6.25rem]", "w-32"].map((w, i) => <Bar key={i} className={`h-[42px] rounded-control! ${w}`} />)}</div></div>
          <div><Line box="h-6" bar="h-4 w-20" /><div className="mt-4 flex flex-wrap gap-2.5">{["w-28", "w-28", "w-20", "w-28", "w-24"].map((w, i) => <Bar key={i} className={`h-[42px] rounded-control! ${w}`} />)}</div></div>
        </div>

        <div className={`panel ${layout.skills}`}>
          <div className="flex items-start justify-between gap-6"><Title width="w-36" note="w-60" /><span className={layout.hero}><Bar className="h-[.86em] w-[1.15em]" /></span></div>
          <div className={layout.clusters}>{[5, 6, 6, 7].map((n, i) => <Ring key={i} nodes={n} />)}</div>
          <div className={layout.skillReadout}><Line box="h-6" bar="h-3 w-4/5" /></div>
        </div>

        <div className={layout.side}>
          <div className={`panel ${layout.projects}`}>
            <div className="flex items-start justify-between gap-4"><Title width="w-20" note="w-48" /><span className={layout.hero}><Bar className="h-[.86em] w-[.6em]" /></span></div>
            <Line box="mt-7 h-5" bar="h-2.5 w-40" />
            <div className="mt-2">{["w-[62%]", "w-full", "w-3/4", "w-3/4"].map((w, i) => (
              <div key={i} className="grid h-9 grid-cols-[7.5rem_minmax(0,1fr)_1.5rem] items-center gap-3"><Bar className="h-3 w-4/5" /><Bar className={`h-2 ${w}`} /><Bar className="ml-auto h-3 w-3" /></div>
            ))}</div>
            <Line box="mt-5 h-6" bar="h-3 w-28" />
          </div>
          <div className={`panel ${layout.tile}`}>
            <Line box="h-6" bar="h-4 w-14" />
            <div className="relative mx-auto aspect-[100/88] w-full max-w-[168px]">
              <span className="about-gauge-mask skeleton-shimmer absolute inset-x-0 top-0 aspect-square rounded-full" />
              <Bar className="absolute left-1/4 top-[40%] h-7 w-1/2" />
            </div>
          </div>
          <div className={`panel ${layout.tile}`}>
            <Line box="h-6" bar="h-4 w-24" />
            <div><span className={layout.figure}><Bar className="h-[1em] w-[.7em]" /></span><Line box="mt-2 h-5" bar="h-3 w-28" /><Line box="mt-1 h-5" bar="h-2.5 w-24" /></div>
          </div>
          <div className={`panel ${layout.leetcode}`}><div className={layout.leetcodeBody}><Bar className="h-12 w-12 shrink-0" /><div className="flex-1"><Line box="h-6" bar="h-4 w-24" /><Line box="mt-1 h-5" bar="h-3 w-3/5" /></div></div></div>
        </div>

        <div className={`panel ${layout.diagnostics}`}>
          <div className="flex min-h-[73px] items-center justify-between gap-6 border-b border-border px-5 py-4 sm:px-8"><Bar className="h-5 w-48" /><Bar className="h-2 w-full max-w-[420px]" /></div>
          <div className={layout.diagnosticsGrid}>
            <div className={layout.cellGrowth}>
              <div className="flex flex-col gap-3 sm:min-h-[4.75rem] sm:flex-row sm:justify-between"><Title width="w-48" note="w-64" /><div className="min-h-[4.75rem] w-full sm:w-52"><Line box="h-7" bar="h-4 w-32 sm:ml-auto" /><Line box="mt-1 h-5" bar="h-3 w-full" /></div></div>
              <div className="mt-5 grid grid-cols-[1.75rem_minmax(0,1fr)]">
                <span />
                <div className={`relative ${layout.plot}`}>
                  {[0, 33.3, 66.6, 100].map((top) => <i key={top} className="absolute inset-x-0 h-px bg-border" style={{ top: `${top}%` }} />)}
                  <span className="about-graph-mask skeleton-shimmer absolute inset-0" />
                </div>
                <span /><div className="mt-3 flex h-4 items-center justify-between"><Bar className="h-2.5 w-14" /><Bar className="h-2.5 w-14" /></div>
              </div>
            </div>
            <div className={layout.cellSignals}>
              <Line box="h-6" bar="h-4 w-16" />
              <div className="mt-4">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex min-h-[3.5rem] items-center gap-3 border-b border-border last:border-0"><Bar className="h-2.5 w-2.5 rounded-full!" /><Bar className="h-3 w-24" /><Bar className="ml-auto h-3 w-20" /></div>)}</div>
            </div>
            <div className={layout.cellTimeline}>
              <Title width="w-32" note="w-56" />
              <div className="mt-5">{[["0%", "18%"], ["27%", "10%"], ["27%", "18%"], ["64%", "18%"], ["73%", "27%"]].map(([left, width], i) => <div key={i} className={layout.lane}><Bar className="h-3 w-4/5" /><span className="relative h-3"><span className="skeleton-shimmer absolute h-3 rounded" style={{ left, width }} /></span></div>)}</div>
              <div className="mt-2 h-4" />
            </div>
            <div className={layout.cellUsage}>
              <Title width="w-44" note="w-28" />
              <div className="mt-5">{[4, 4, 4, 3, 2, 2].map((n, i) => <div key={i} className={layout.usageRow}><Bar className="h-3 w-4/5" /><span className="flex gap-0.5">{[0, 1, 2, 3].map((j) => <Bar key={j} className={`h-2.5 flex-1 rounded-sm! ${j < n ? "" : "opacity-40"}`} />)}</span><Bar className="ml-auto h-3 w-3" /></div>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
