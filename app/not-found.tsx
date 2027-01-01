import type { Metadata } from "next";
import ActionLink from "@/components/motion/ActionLink";
import MaskText from "@/components/motion/MaskText";

export const metadata: Metadata = {
  title: "404 | San Station",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh items-center px-5 py-28 sm:px-8 lg:px-12">
      <section className="mx-auto w-full max-w-[1440px]">
        <p className="text-lg text-foreground-accent">Lost in the cosmos</p>
        <h1 className="mt-4 font-display text-[clamp(7rem,26vw,20rem)] font-semibold leading-[0.8] tracking-[-0.07em]">
          <MaskText immediate by="char" each={0.1} delay={0.3} text="404" />
        </h1>
        <h2 className="mt-10 font-display text-2xl font-semibold tracking-[-0.035em] sm:text-4xl">This page drifted out of orbit.</h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-foreground-secondary">
          The page you are looking for is not here. It may have moved, or the address may be out of date.
        </p>
        <ActionLink href="/" className="mt-9">
          <span aria-hidden="true" className="transition-transform duration-500 ease-cinematic group-hover/action:-translate-x-1">&#8592;</span>
          Return to San Station
        </ActionLink>
      </section>
    </main>
  );
}
