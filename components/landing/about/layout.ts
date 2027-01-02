/**
 * Geometry shared by the live dashboard and its skeleton. Both render from
 * these classes, so a change here keeps the two aligned.
 */
export const layout = {
  section: "relative scroll-mt-16 px-3 py-20 sm:px-8 sm:py-28 lg:px-12",
  grid: "relative mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5",

  identity: "lg:col-span-12",
  topBar: "flex min-h-[61px] flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3 sm:px-8",
  identityBody: "grid items-center gap-10 px-5 py-8 sm:px-8 sm:py-12 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-12",
  portrait: "relative mx-auto w-full max-w-[560px]",
  heading: "font-display text-[clamp(2.3rem,5vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.05em]",
  contacts: "mt-9 grid list-none gap-x-8 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2",
  contact: "flex items-center gap-3.5 border-t border-border py-4",

  intro: "px-2 py-12 sm:px-8 lg:col-span-7 lg:py-20 lg:pl-12 lg:pr-10",
  lead: "font-display text-[clamp(1.5rem,2.7vw,2.5rem)] font-medium leading-[1.2] tracking-[-0.035em]",
  body: "mt-7 max-w-[60ch] text-[1.0625rem] leading-[1.75] text-foreground sm:text-lg sm:leading-[1.75]",
  focus: "flex flex-col justify-between gap-10 p-6 sm:p-8 lg:col-span-5",

  skills: "flex flex-col p-5 sm:p-8 lg:col-span-7",
  clusters: "relative my-6 grid flex-1 grid-cols-2 content-center gap-x-3 gap-y-6",
  ring: "relative mx-auto aspect-square w-full max-w-[210px]",
  skillReadout: "min-h-[5.25rem] border-t border-border pt-4 sm:min-h-[4.5rem]",

  side: "grid grid-cols-2 gap-4 lg:col-span-5 lg:gap-5",
  projects: "col-span-2 p-6 sm:p-8",
  tile: "flex h-full min-h-[236px] flex-col justify-between p-5 sm:p-6",
  leetcode: "col-span-2",
  leetcodeBody: "flex min-h-[104px] items-center gap-4 p-5 sm:gap-5 sm:px-7",

  diagnostics: "overflow-hidden lg:col-span-12",
  diagnosticsGrid: "grid lg:grid-cols-12",
  cellGrowth: "p-5 sm:p-8 lg:col-span-8 lg:border-r lg:border-border",
  cellSignals: "border-t border-border p-5 sm:p-8 lg:col-span-4 lg:border-t-0",
  cellTimeline: "border-t border-border p-5 sm:p-8 lg:col-span-7 lg:border-r",
  cellUsage: "border-t border-border p-5 sm:p-8 lg:col-span-5",
  plot: "h-[210px] sm:h-[250px]",
  lane: "grid h-11 grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]",
  usageRow: "grid h-11 grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-4",

  title: "text-base font-semibold tracking-[-0.015em]",
  hero: "font-display text-[clamp(4.5rem,8vw,7.5rem)] font-semibold leading-[.86] tracking-[-0.06em]",
  figure: "font-display text-[clamp(2.6rem,4vw,3.75rem)] font-semibold leading-none tracking-[-0.05em]",
} as const;
