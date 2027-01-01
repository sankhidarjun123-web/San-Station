"use client";

import { Fragment } from "react";
import { motion } from "motion/react";
import { ease } from "./tokens";

type MaskTextProps = {
  text: string;
  /** Split into words (default) or individual characters. */
  by?: "word" | "char";
  delay?: number;
  each?: number;
  /** Play on mount instead of on scroll: for the hero. */
  immediate?: boolean;
  className?: string;
};

/**
 * Typography reveal: each unit rises out of its own baseline mask.
 * Words stay unbroken and the full string is exposed once to screen readers.
 */
export default function MaskText({ text, by = "word", delay = 0, each, immediate = false, className }: MaskTextProps) {
  const step = each ?? (by === "char" ? 0.035 : 0.08);
  const words = text.split(/\s+/).filter(Boolean);
  const offsets = words.map((_, index) =>
    by === "char" ? words.slice(0, index).reduce((total, word) => total + Array.from(word).length, 0) : index
  );
  const play = immediate
    ? { initial: "hidden", animate: "visible" }
    : { initial: "hidden", whileInView: "visible", viewport: { once: true, amount: 0.6 } };

  return (
    <motion.span {...play} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          {wordIndex > 0 && " "}
          <span aria-hidden="true" className="-mx-[0.06em] -mb-[0.22em] -mt-[0.1em] inline-block overflow-hidden whitespace-nowrap px-[0.06em] pb-[0.22em] pt-[0.1em] align-baseline">
            {(by === "char" ? Array.from(word) : [word]).map((unit, unitIndex) => (
              <motion.span
                key={unitIndex}
                className="inline-block origin-bottom-left"
                variants={{
                  hidden: { y: "115%", rotate: by === "char" ? 8 : 4 },
                  visible: {
                    y: "0%",
                    rotate: 0,
                    transition: { duration: 1.15, ease, delay: delay + (offsets[wordIndex] + unitIndex) * step },
                  },
                }}
              >
                {unit}
              </motion.span>
            ))}
          </span>
        </Fragment>
      ))}
    </motion.span>
  );
}
