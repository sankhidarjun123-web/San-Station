import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 | San Station",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[72svh] items-center justify-center overflow-hidden bg-[#050914] px-6 py-20 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 8% 18%, #d7eeff 99%, transparent), radial-gradient(1px 1px at 19% 72%, #9bdcff 99%, transparent), radial-gradient(2px 2px at 31% 34%, #ffffff 99%, transparent), radial-gradient(1px 1px at 44% 83%, #b6d8ff 99%, transparent), radial-gradient(1.5px 1.5px at 57% 14%, #e9f5ff 99%, transparent), radial-gradient(1px 1px at 68% 62%, #9bdcff 99%, transparent), radial-gradient(2px 2px at 79% 27%, #ffffff 99%, transparent), radial-gradient(1px 1px at 91% 76%, #c9e4ff 99%, transparent), radial-gradient(1px 1px at 13% 48%, #ffffff 99%, transparent), radial-gradient(1px 1px at 86% 48%, #a5d8ff 99%, transparent)",
          backgroundSize: "100% 100%",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(78vw,680px)] w-[min(78vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/[0.08] shadow-[0_0_120px_rgba(34,211,238,0.08),inset_0_0_100px_rgba(59,130,246,0.05)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(56vw,470px)] w-[min(56vw,470px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-100/[0.06]"
      />

      <section className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/15 bg-cyan-100/[0.04] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-100/75">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_3px_rgba(103,232,249,0.65)]" />
          Lost in the cosmos
        </p>

        <h1 className="select-none bg-gradient-to-b from-white via-sky-100 to-blue-300 bg-clip-text font-display text-[clamp(7rem,25vw,16rem)] font-semibold leading-[0.78] tracking-[-0.1em] text-transparent drop-shadow-[0_0_48px_rgba(56,189,248,0.2)]">
          404
        </h1>

        <div className="mt-9 max-w-xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            This page drifted out of orbit.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
            The page you are looking for is not here. It may have moved, or the
            address may be out of date.
          </p>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-cyan-200/25 bg-cyan-200/[0.08] px-6 text-sm font-medium text-cyan-50 transition hover:border-cyan-100/50 hover:bg-cyan-100/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050914]"
        >
          <span aria-hidden="true">&#8592;</span>
          Return to San Station
        </Link>

        <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-600">
          Signal lost | 404
        </p>
      </section>
    </main>
  );
}