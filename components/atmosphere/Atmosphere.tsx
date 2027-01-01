"use client";

import { useEffect, useRef } from "react";

/** The single, continuous environment behind every public page. */
export default function Atmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | null = null;
    let cancelled = false;

    void import("./engine").then(({ startAtmosphere }) => {
      if (cancelled || !canvasRef.current) return;
      try {
        stop = startAtmosphere(canvasRef.current);
      } catch (error) {
        console.error(error);
      }
      if (stop && canvasRef.current) canvasRef.current.style.opacity = "1";
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-lvh w-full opacity-0 transition-opacity duration-1000"
    />
  );
}
