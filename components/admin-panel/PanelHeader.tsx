import Link from "next/link";
import Icon from "./Icon";

export default function PanelHeader() {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
      <div className="flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-2xl font-black text-white shadow-[0_0_28px_rgba(168,85,247,.32)]">A</div>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-400">Manage your portfolio content, profile, projects, skills, and experience.</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <Link href="/" className="inline-flex items-center gap-2 border border-violet-300/35 px-4 py-2.5 text-sm font-medium text-violet-100 transition hover:border-violet-200/70 hover:bg-violet-400/10">
          View portfolio <Icon name="external" className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}
