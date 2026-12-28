import Link from "next/link";
import Icon, { type IconName } from "./Icon";

export default function ActionLink({ href, children, icon = "plus", quiet = false }: { href: string; children: string; icon?: IconName; quiet?: boolean }) {
  return <Link href={href} className={quiet ? "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-100 transition hover:bg-violet-400/10" : "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-violet-300/40 bg-gradient-to-r from-violet-600/75 to-fuchsia-600/65 px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_22px_rgba(139,92,246,.16)] transition hover:brightness-110"}>
    <Icon name={icon} className="h-4 w-4" />{children}
  </Link>;
}
