"use client";

import { useEffect } from "react";

/** One delegated listener feeds the edge light of whichever .panel is hovered. */
export function usePointerLight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let latest: PointerEvent | null = null;

    const write = () => {
      frame = 0;
      const target = latest?.target;
      if (!latest || !(target instanceof Element)) return;
      for (let panel = target.closest<HTMLElement>(".panel"); panel; panel = panel.parentElement?.closest<HTMLElement>(".panel") ?? null) {
        const box = panel.getBoundingClientRect();
        panel.style.setProperty("--mx", `${latest.clientX - box.left}px`);
        panel.style.setProperty("--my", `${latest.clientY - box.top}px`);
      }
    };
    const onMove = (event: PointerEvent) => {
      latest = event;
      if (!frame) frame = requestAnimationFrame(write);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);
}
