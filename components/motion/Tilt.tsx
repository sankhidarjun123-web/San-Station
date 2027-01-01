"use client";

import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const settle = { stiffness: 140, damping: 16, mass: 0.7 };

/** Leans a surface toward the pointer with some weight behind it. */
export default function Tilt({ children, max = 7, rest = 0, className, maxWidth, onPointerEnter }: { children: ReactNode; max?: number; rest?: number; className?: string; maxWidth?: string; onPointerEnter?: () => void }) {
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), settle);
  const rotateY = useSpring(useMotionValue(rest), settle);

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1300, maxWidth }}
      onPointerEnter={onPointerEnter}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 2 * max);
        rotateX.set((0.5 - (event.clientY - box.top) / box.height) * 2 * max * 0.7);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(rest);
      }}
    >
      {children}
    </motion.div>
  );
}
