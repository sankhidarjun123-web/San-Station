"use client";

import { useCallback, useState } from "react";

/** A logo from the CDN. Its plate shimmers until the file arrives, and falls back to an initial if it never does. */
export default function RemoteIcon({ src, name, className = "" }: { src: string; name: string; className?: string }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  // Cached files can finish before hydration, when no load event will follow.
  const attach = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) node.decode().then(() => setState("ready"), () => setState("failed"));
  }, []);

  return (
    <span className={`logo-plate relative overflow-hidden ${className}`}>
      {state === "loading" && <span aria-hidden="true" className="skeleton-shimmer absolute inset-0 rounded-full" />}
      {state === "failed" && <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-xs font-semibold text-[#0c2136]">{name.charAt(0).toUpperCase()}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element -- small SVG logos from arbitrary hosts */}
      <img ref={attach} src={src} alt="" onLoad={() => setState("ready")} onError={() => setState("failed")} className={`h-[62%] w-[62%] object-contain transition-opacity duration-500 ${state === "ready" ? "" : "opacity-0"}`} />
    </span>
  );
}
