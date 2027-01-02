"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

const width = 220;
const height = 165;
const frameTime = 1000 / 24;

/** Analogue snow: short horizontal grains, a drifting hum bar and a few torn lines. */
function paintSnow(context: CanvasRenderingContext2D, frame: ImageData, tick: number) {
  const pixels = new Uint32Array(frame.data.buffer);
  let tear = 0;
  for (let y = 0; y < height; y += 1) {
    const hum = 0.72 + 0.28 * Math.sin((y / height) * Math.PI * 2 - tick * 0.22);
    if (tear > 0) tear -= 1;
    else if (Math.random() < 0.012) tear = 2 + Math.floor(Math.random() * 4);
    for (let x = 0; x < width;) {
      const level = Math.min(235, Math.random() ** 1.5 * 225 * hum + (tear ? 60 : 8));
      const grain = 1 + Math.floor(Math.random() * (tear ? 9 : 3));
      // Little-endian ABGR, leaning to the blue-grey of an old phosphor tube.
      const colour = (255 << 24) | (Math.min(255, level * 1.08) << 16) | (level << 8) | (level * 0.93);
      for (const end = Math.min(width, x + grain); x < end; x += 1) pixels[y * width + x] = colour;
    }
  }
  context.putImageData(frame, 0, 0);
}

/** An old television losing its channel. Covers the portrait while the next one is fetched. */
export default function TvStatic({ still }: { still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const image = context.createImageData(width, height);
    let tick = 0;
    paintSnow(context, image, tick);
    if (still) return;

    let last = performance.now();
    let request = requestAnimationFrame(function loop(now) {
      request = requestAnimationFrame(loop);
      if (now - last < frameTime) return;
      last = now;
      paintSnow(context, image, ++tick);
    });
    return () => cancelAnimationFrame(request);
  }, [still]);

  return (
    <motion.div role="status" exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="pointer-events-none absolute inset-0 z-10 grid place-items-center overflow-hidden rounded-panel">
      <canvas ref={canvasRef} width={width} height={height} aria-hidden="true" className="ambient-motion tv-snow absolute inset-0 h-full w-full" />
      <span aria-hidden="true" className="ambient-motion tv-sync absolute inset-x-0 top-0 h-[22%]" />
      <span aria-hidden="true" className="tv-glass absolute inset-0" />
      <span className="ambient-motion tv-caption relative bg-black/75 px-3.5 py-1.5 font-mono text-sm text-[#f3efdf]">Please stand by</span>
    </motion.div>
  );
}
