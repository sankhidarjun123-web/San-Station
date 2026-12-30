
type SkeletonPage =
  | "home"
  | "about"
  | "contact"
  | "experiences"
  | "projects"
  | "skills";

function Bar({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-md ${className}`}
    />
  );
}

function Heading({ label }: { label: string }) {
  return (
    <div className="mb-10 sm:mb-14">
      <p className="mb-4 font-mono text-[10px] tracking-[.24em] text-sky-700/60 dark:text-cyan-200/55">
        {label.toUpperCase()}
      </p>
      <Bar className="h-9 w-64 max-w-[72vw] sm:h-12 sm:w-96" />
      <Bar className="mt-5 h-3 w-full max-w-xl" />
    </div>
  );
}

/* =========================
   HOME SKELETON
========================= */

function HomeSkeleton() {
  return (
    <main
      aria-label="Loading home page"
      className="min-h-screen overflow-hidden bg-slate-50 px-5 pb-20 pt-32 text-slate-900 transition-colors dark:bg-[#030b14] dark:text-white sm:px-8 lg:px-[5vw]"
    >
      <div className="mx-auto w-full max-w-[1500px]">
        <section className="flex min-h-[58svh] flex-col justify-center">
          <Bar className="mb-6 h-3 w-40" />
          <Bar className="h-12 w-[min(760px,86vw)] sm:h-20" />
          <Bar className="mt-4 h-12 w-[min(560px,72vw)] sm:h-20" />
          <Bar className="mt-8 h-4 w-full max-w-2xl" />
          <Bar className="mt-3 h-4 w-4/5 max-w-xl" />

          <div className="mt-9 flex gap-3">
            <Bar className="h-12 w-36" />
            <Bar className="h-12 w-32" />
          </div>
        </section>

        <section className="mt-12 grid gap-8 py-12 md:grid-cols-[.8fr_1.2fr]">
          <Bar className="aspect-[4/4.2] w-full max-w-md" />

          <div className="space-y-4 self-center">
            <Bar className="h-3 w-32" />
            <Bar className="h-10 w-3/4" />
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-5/6" />
            <Bar className="h-4 w-2/3" />
          </div>
        </section>

        <section className="py-12">
          <Heading label="Projects" />
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1].map((item) => (
              <Bar key={item} className="h-64 w-full" />
            ))}
          </div>
        </section>

        <Bar className="my-10 h-[420px] w-full" />

        <section className="py-12">
          <Heading label="Experience" />
          <Bar className="h-64 w-full" />
        </section>
      </div>
    </main>
  );
}

/* =========================
   ABOUT SKELETON
========================= */

function AboutPageSkeleton() {
  return (
    <main
      aria-label="Loading About holographic monitor"
      className="relative isolate min-h-screen overflow-hidden bg-[#edf4fb] pb-8 pt-[108px] text-slate-900 transition-colors dark:bg-[#020914] dark:text-white sm:pt-[120px]"
    >
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_17%_22%,rgba(63,104,255,.08),transparent_34%),radial-gradient(ellipse_at_84%_16%,rgba(54,170,255,.08),transparent_32%)] dark:bg-[radial-gradient(ellipse_at_17%_22%,rgba(63,104,255,.13),transparent_34%),radial-gradient(ellipse_at_84%_16%,rgba(54,170,255,.13),transparent_32%)]"
      />

      <div className="relative mx-auto w-full max-w-[1840px] px-3 sm:px-5 lg:px-[3vw]">

        {/* Monitor frame */}
        <div className="relative overflow-hidden rounded-[17px] border border-sky-500/40 bg-[#f4faff]/85 p-2 shadow-[0_0_22px_rgba(23,148,235,.12)] transition-colors dark:border-cyan-300/60 dark:bg-[#04172a]/90 dark:shadow-[0_0_30px_rgba(20,166,255,.3)] sm:rounded-[22px] sm:p-3 lg:p-4">

          {/* Grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(23,115,174,.14)_1px,transparent_1px),linear-gradient(90deg,rgba(23,115,174,.12)_1px,transparent_1px)] [background-size:36px_36px]"
          />

          {/* Top bar */}
          <div className="relative z-[1] mb-3 flex items-center justify-between gap-3 border-b border-sky-700/20 px-2 pb-3 dark:border-cyan-200/20 sm:px-4 sm:pb-4">
            <Bar className="h-3 w-48" />
            <Bar className="h-8 w-24" />
          </div>

          <div className="relative z-[1] grid gap-4 xl:grid-cols-[142px_minmax(0,1fr)_142px] xl:gap-4">

            {/* Left sidebar */}
            <div className="hidden border-r border-sky-700/20 pr-3 xl:block dark:border-cyan-200/20">
              <Bar className="mb-4 h-3 w-28" />

              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="mb-4 border-b border-sky-700/15 pb-3 dark:border-cyan-200/15"
                >
                  <Bar className="h-3 w-24" />
                  <Bar className="mt-2 h-2 w-16" />
                  <Bar className="mt-2 h-1 w-full" />
                </div>
              ))}
            </div>

            {/* Main content */}
            <div className="min-w-0">
              <Bar className="mb-3 h-6 w-28" />

              <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,.68fr)_minmax(0,1.32fr)] xl:gap-6">

                {/* Profile image */}
                <div className="mx-auto w-full max-w-[350px] px-2 py-2 lg:max-w-none">
                  <div className="relative aspect-[4/5.35] w-full overflow-hidden rounded-[22px] border-[3px] border-sky-400/50 bg-slate-200 shadow-[0_0_22px_rgba(63,159,255,.15)] transition-colors dark:border-sky-400/70 dark:bg-[#0a2038] dark:shadow-[0_0_22px_rgba(63,159,255,.25)]">

                    <div className="absolute inset-0 grid place-items-center bg-slate-100/80 dark:bg-[#031323]/65">
                      <Bar className="h-16 w-16 rounded-full" />
                      <Bar className="absolute top-[54%] h-3 w-14" />
                      <Bar className="absolute top-[62%] h-1 w-40" />
                    </div>

                  </div>

                  <Bar className="mx-auto mt-3 h-3 w-36" />
                </div>

                {/* Information panel */}
                <div className="grid gap-5 rounded-[15px] border border-sky-500/30 bg-white/75 p-4 transition-colors dark:border-cyan-300/30 dark:bg-[#06182b]/65 sm:p-5 lg:p-6">

                  <div className="space-y-3">
                    <Bar className="h-9 w-4/5 max-w-md" />

                    <div className="space-y-2">
                      {Array.from({ length: 18 }, (_, item) => (
                        <Bar
                          key={item}
                          className={`h-3.5 ${
                            item % 5 === 3
                              ? "w-10/12"
                              : item % 7 === 4
                                ? "w-8/12"
                                : "w-full"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid content-start gap-4 border-t border-sky-600/20 pt-4 dark:border-cyan-200/20 sm:grid-cols-2 2xl:grid-cols-1 2xl:border-l 2xl:border-t-0 2xl:pl-5 2xl:pt-1">
                    {[0, 1, 2, 3, 4].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <Bar className="h-7 w-7 shrink-0" />

                        <div className="flex-1 space-y-2">
                          <Bar className="h-3 w-4/5" />
                          <Bar className="h-2.5 w-3/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats and interests */}
              <div className="mt-4 grid gap-3 2xl:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="flex min-h-[78px] flex-col items-center justify-center gap-1 border border-sky-500/30 bg-white/70 px-1.5 py-2 transition-colors dark:border-cyan-300/40 dark:bg-[#062039]/65 sm:min-h-[88px] sm:flex-row sm:gap-2 sm:px-3"
                    >
                      <Bar className="h-9 w-9" />

                      <div className="space-y-1">
                        <Bar className="h-2.5 w-12" />
                        <Bar className="h-6 w-10" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border border-sky-500/30 bg-white/65 p-3 transition-colors dark:border-cyan-300/35 dark:bg-[#061a2e]/60 sm:p-4">
                  <Bar className="mb-3 h-3 w-24" />

                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: 5 }, (_, item) => (
                      <Bar
                        key={item}
                        className="h-8 w-20 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right sidebar */}
            <div className="hidden border-l border-sky-700/20 pl-3 xl:block dark:border-cyan-200/20">
              <Bar className="mb-4 h-3 w-20" />

              {[0, 1, 2, 3].map((item) => (
                <Bar key={item} className="mb-3 h-6 w-full" />
              ))}

              <Bar className="mt-5 h-12 w-full" />
            </div>
          </div>

          {/* Mobile sidebar */}
          <div className="relative z-[1] mt-4 grid grid-cols-1 gap-3 border-t border-sky-700/15 px-2 pt-3 dark:border-cyan-200/15 xl:hidden sm:grid-cols-2 sm:px-4">

            <div className="grid grid-cols-2 gap-2">
              <Bar className="col-span-2 h-3 w-28" />

              {[0, 1, 2, 3].map((item) => (
                <Bar key={item} className="h-9 w-full" />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Bar className="col-span-2 h-3 w-20" />

              {[0, 1, 2, 3].map((item) => (
                <Bar key={item} className="h-6 w-full" />
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-[1] mt-3 border-t border-sky-700/20 px-2 pt-2 dark:border-cyan-200/20 sm:px-4">
            <Bar className="h-2.5 w-40" />
          </div>
        </div>

        {/* Monitor stand */}
        <div
          aria-hidden="true"
          className="relative mx-auto -mt-1 h-32 w-[min(74%,1000px)] sm:h-40"
        >
          <div className="absolute inset-x-[13%] top-0 h-[75%] bg-gradient-to-b from-sky-400/10 via-sky-400/5 to-transparent dark:from-cyan-400/15 dark:via-sky-400/10 dark:to-transparent [clip-path:polygon(38%_0,62%_0,100%_100%,0_100%)]" />

          <div className="absolute left-1/2 top-[42%] h-16 w-[72%] -translate-x-1/2 rounded-[50%] border border-sky-500/30 dark:border-cyan-500/45" />

          <div className="absolute bottom-2 left-1/2 h-7 w-[92%] -translate-x-1/2 border border-sky-500/35 bg-slate-200 dark:border-sky-600/45 dark:bg-[#071629] [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]" />
        </div>
      </div>
    </main>
  );
}

/* =========================
   GENERIC PAGE SKELETON
========================= */

export default function PageSkeleton({
  page,
}: {
  page: SkeletonPage;
}) {
  if (page === "home") return <HomeSkeleton />;

  if (page === "about") return <AboutPageSkeleton />;

  return (
    <main
      aria-label={`Loading ${page} page`}
      className="min-h-[72svh] bg-slate-50 px-5 pb-24 pt-32 text-slate-900 transition-colors dark:bg-[#030b14] dark:text-white sm:px-8 lg:px-[5vw]"
    >
      <div className="mx-auto w-full max-w-[1600px]">
        <Heading label={page} />

        {/* Contact */}
        {page === "contact" && (
          <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
            <div className="space-y-4">
              <Bar className="h-8 w-3/4" />
              <Bar className="h-4 w-full" />
              <Bar className="h-4 w-5/6" />
            </div>

            <div className="space-y-5">
              <Bar className="h-12 w-full" />
              <Bar className="h-12 w-full" />
              <Bar className="h-36 w-full" />
              <Bar className="h-12 w-40" />
            </div>
          </div>
        )}

        {/* Experiences */}
        {page === "experiences" && (
          <div className="space-y-8">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="flex min-h-48 items-start gap-6 py-6 sm:gap-10"
              >
                <Bar className="h-24 w-24 shrink-0 sm:h-32 sm:w-32" />

                <div className="flex-1 space-y-4">
                  <Bar className="h-3 w-40" />
                  <Bar className="h-8 w-3/4" />
                  <Bar className="h-4 w-1/2" />
                  <Bar className="h-4 w-full max-w-3xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {page === "projects" && (
          <div className="grid gap-6 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item}>
                <Bar className="aspect-[1.5] w-full" />
                <Bar className="mt-5 h-3 w-32" />
                <Bar className="mt-3 h-7 w-3/4" />
                <Bar className="mt-3 h-4 w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {page === "skills" && (
          <Bar className="h-[min(62svh,680px)] min-h-[420px] w-full" />
        )}
      </div>
    </main>
  );
}
