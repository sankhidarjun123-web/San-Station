"use client";

import { useEffect, type ReactNode } from "react";
import Icon from "./Icon";

interface PopupProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Popup({ open, title, onClose, children }: PopupProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/35 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[min(48rem,calc(100dvh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-violet-200/25 bg-[#111329]/90 shadow-2xl shadow-black/40 backdrop-blur-xl"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-violet-200/10 px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>
      </section>
    </div>
  );
}
