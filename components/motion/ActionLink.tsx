"use client";

import Link from "next/link";
import type { ComponentProps, PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const MotionLink = motion.create(Link);

/** Pulls an element a few pixels toward the cursor, then springs it home. */
export function useMagnetic(strength = 0.22) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.5 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.5 });

  return {
    style: { x, y },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (reduceMotion || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - box.left - box.width / 2) * strength);
      y.set((event.clientY - box.top - box.height / 2) * strength);
    },
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
  };
}

export const actionClass = (variant: "solid" | "outline") =>
  `group/action relative isolate inline-flex min-h-13 whitespace-nowrap cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-control border px-7 py-3.5 text-[0.9375rem] font-medium no-underline transition-[color,box-shadow,border-color] duration-500 ease-cinematic disabled:cursor-wait disabled:opacity-70 ${
    variant === "solid"
      ? "border-cta bg-cta text-foreground-inverted hover:shadow-glow"
      : "border-border-strong bg-panel text-foreground hover:border-cta hover:text-foreground-inverted"
  }`;

/** Colour fill that wipes up through the button on hover. */
export function ActionFill({ variant }: { variant: "solid" | "outline" }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-cinematic group-hover/action:scale-y-100 ${variant === "solid" ? "bg-primary" : "bg-cta"}`}
    />
  );
}

type ActionLinkProps = {
  href: string;
  variant?: "solid" | "outline";
  children: ReactNode;
  className?: string;
} & Pick<ComponentProps<"a">, "target" | "rel" | "download" | "aria-label">;

export default function ActionLink({ href, variant = "solid", children, className = "", ...rest }: ActionLinkProps) {
  const magnetic = useMagnetic();
  const props = {
    ...magnetic,
    ...rest,
    whileTap: { scale: 0.96 },
    className: `${actionClass(variant)} ${className}`,
  };
  const content = (
    <>
      <ActionFill variant={variant} />
      {children}
    </>
  );

  return href.startsWith("/")
    ? <MotionLink href={href} {...props}>{content}</MotionLink>
    : <motion.a href={href} {...props}>{content}</motion.a>;
}
