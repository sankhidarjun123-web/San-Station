import AboutSkeleton from "@/components/landing/about/AboutSkeleton";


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

/* Mirrors the hero's composition; the live background shows through. */
function HomeSkeleton() {
  return (
    <main aria-label="Loading home page" className="relative min-h-svh overflow-x-clip">
      <div className="px-5 sm:px-8 lg:px-12">
      <div className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col justify-end pb-14 pt-[46svh] md:justify-center md:pb-24 md:pt-32">
        <Bar className="mb-7 h-5 w-36" />
        <Bar className="h-[clamp(3.2rem,9.4vw,9.2rem)] w-[min(520px,70vw)]" />
        <Bar className="mt-3 h-[clamp(3.2rem,9.4vw,9.2rem)] w-[min(600px,80vw)]" />
        <Bar className="mt-9 h-6 w-64" />
        <Bar className="mt-5 h-4 w-full max-w-md" />
        <Bar className="mt-3 h-4 w-3/4 max-w-sm" />
        <div className="mt-10 flex gap-4">
          <Bar className="h-13 w-44" />
          <Bar className="h-13 w-48" />
        </div>
      </div>
      </div>
      <AboutSkeleton />
    </main>
  );
}

/* =========================
   ABOUT SKELETON
========================= */

function AboutPageSkeleton() {
  return (
    <main aria-label="Loading about page" className="relative min-h-screen overflow-x-clip pt-16">
      <AboutSkeleton />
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
