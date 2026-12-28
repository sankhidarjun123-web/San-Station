import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | San Station",
  description: "Manage the San Station portfolio.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#030b14] font-body text-[#e4f1ff]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_22%,rgba(28,132,203,.19),transparent_38%),radial-gradient(ellipse_at_85%_76%,rgba(29,103,190,.12),transparent_42%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.12] [background-image:linear-gradient(rgba(87,174,224,.22)_1px,transparent_1px),linear-gradient(90deg,rgba(87,174,224,.22)_1px,transparent_1px)] [background-size:52px_52px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative z-[1] min-h-screen">{children}</div>
    </div>
  );
}
