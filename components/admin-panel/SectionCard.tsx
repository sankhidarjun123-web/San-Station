import type { ReactNode } from "react";
import type { IconName } from "./Icon";
import Icon from "./Icon";

export default function SectionCard({ id, title, subtitle, icon, action, children, className = "" }: { id: string; title: string; subtitle?: string; icon: IconName; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`min-w-0 rounded-2xl border border-violet-300/20 bg-[#111329]/85 p-5 shadow-[0_14px_45px_rgba(0,0,0,.16)] sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 text-violet-300"><Icon name={icon} className="h-7 w-7" /></span>
          <div><h2 className="font-display text-lg font-semibold text-white sm:text-xl">{title}</h2>{subtitle && <p className="mt-1 text-xs leading-5 text-slate-400 sm:text-sm">{subtitle}</p>}</div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}