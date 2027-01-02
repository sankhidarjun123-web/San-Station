"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";
import { ease } from "@/components/motion/tokens";

/** Counts up once on entering the viewport. The final width is reserved, so nothing shifts. */
export default function Counter({ value, decimals = 0, delay = 0, className = "" }: { value: number; decimals?: number; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const final = value.toFixed(decimals);

  useEffect(() => {
    const node = digits.current;
    if (!node) return;
    if (reduceMotion) {
      node.textContent = final;
      return;
    }
    if (!visible) {
      node.textContent = (0).toFixed(decimals);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.9,
      delay,
      ease,
      onUpdate: (latest) => { node.textContent = latest.toFixed(decimals); },
    });
    return () => controls.stop();
  }, [decimals, delay, final, reduceMotion, value, visible]);

  return (
    <span ref={ref} className={`inline-grid ${className}`}>
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">{final}</span>
      <span className="sr-only">{final}</span>
      <span ref={digits} aria-hidden="true" className="col-start-1 row-start-1">{final}</span>
    </span>
  );
}
