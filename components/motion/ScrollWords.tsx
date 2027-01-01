"use client";

import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";

/**
 * Body copy that comes into focus as it is read. Words are toggled directly on
 * the DOM so scrolling never re-renders React.
 */
export default function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const lit = useRef(0);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.55"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const words = ref.current?.children;
    if (!words) return;
    const next = Math.ceil(progress * words.length);
    const from = Math.min(next, lit.current);
    const to = Math.max(next, lit.current);
    for (let index = from; index < to; index += 1) {
      (words[index] as HTMLElement).style.opacity = index < next ? "1" : "";
    }
    lit.current = next;
  });

  return (
    <p ref={ref} className={`whitespace-pre-wrap ${className ?? ""}`}>
      {text.split(/(?<=\s)(?=\S)/).map((word, index) => (
        <span key={index} className="opacity-35 transition-opacity duration-500 motion-reduce:opacity-100" style={reduceMotion ? { opacity: 1 } : undefined}>
          {word}
        </span>
      ))}
    </p>
  );
}
