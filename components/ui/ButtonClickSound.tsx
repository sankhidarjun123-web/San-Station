"use client";

import { useEffect } from "react";

export default function ButtonClickSound() {
  useEffect(() => {
    function playButtonSound(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const control = target.closest("button, input[type='button'], input[type='submit'], input[type='reset'], a[href], [role='button']");
      if (!control || control.matches(":disabled, [aria-disabled='true'], [data-sound-ignore]")) return;

      const sound = new Audio("/audio/interface-click.wav");
      sound.volume = 0.28;
      void sound.play().catch(() => {});
    }

    document.addEventListener("click", playButtonSound, true);
    return () => document.removeEventListener("click", playButtonSound, true);
  }, []);

  return null;
}
