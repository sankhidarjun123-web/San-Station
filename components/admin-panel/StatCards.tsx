import { dashboardStats } from "../../features/AdminPanel/data";
import Icon from "./Icon";

const tones = {
  emerald: "text-emerald-300 bg-emerald-400/10",
  violet: "text-violet-300 bg-violet-400/10",
  cyan: "text-cyan-300 bg-cyan-400/10",
  pink: "text-pink-300 bg-pink-400/10",
};

export default function StatCards({ projectCount, skillCount, experienceCount }: { projectCount: number; skillCount: number; experienceCount: number }) {
  const values: Record<string, number | "Configured"> = {
    "Owner profile": "Configured",
    Projects: projectCount,
    Skills: skillCount,
    Experiences: experienceCount,
  };

  return (
    <section aria-label="Portfolio summary" className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {dashboardStats.map((stat) => (
        <article key={stat.label} className="flex min-h-[92px] items-center gap-4 rounded-2xl border border-violet-300/20 bg-[#13152b]/80 px-5 py-4 shadow-[0_12px_40px_rgba(0,0,0,.12)]">
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[stat.tone]}`}><Icon name={stat.icon} className="h-6 w-6" /></div>
          <div><p className="text-sm text-slate-400">{stat.label}</p><p className="mt-1 text-lg font-semibold text-white">{values[stat.label] === "Configured" ? <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400" />Configured</span> : values[stat.label]}</p></div>
        </article>
      ))}
    </section>
  );
}
