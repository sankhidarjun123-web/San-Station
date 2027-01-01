import type { Transition, Variants } from "motion/react";

/** One easing curve and two springs carry the whole site. */
export const ease = [0.16, 1, 0.3, 1] as const;

export const spring = {
  /** Small controls: indicators, toggles, magnetic buttons. */
  snappy: { type: "spring", stiffness: 420, damping: 34 },
  /** Larger surfaces that should feel like they have mass. */
  heavy: { type: "spring", stiffness: 150, damping: 20, mass: 0.8 },
} satisfies Record<string, Transition>;

export const inView = { once: true, amount: 0.25 } as const;

export const stagger = (each = 0.07, delay = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: each, delayChildren: delay } },
});

export const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease } },
};

/** Opens like an aperture: used for images and instrument panels. */
export const aperture: Variants = {
  hidden: { opacity: 0, clipPath: "inset(18% 12% 18% 12% round 40px)", scale: 0.96 },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 0px)",
    scale: 1,
    transition: { duration: 1.3, ease },
  },
};
