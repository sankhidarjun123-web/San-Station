"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/themeScript";

export type Theme = "dark" | "light";
type Origin = { x: number; y: number };
type Listener = (theme: Theme, origin?: Origin) => void;

/** Must match the `--*` token transition duration in globals.css. */
export const THEME_SWITCH_MS = 900;

const listeners = new Set<Listener>();
let switchTimer = 0;

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function subscribeTheme(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function applyTheme(theme: Theme, origin?: Origin) {
  if (getTheme() === theme) return;
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener(theme, origin));
}

/** User-initiated switch: persists the choice and morphs every colour token. */
export function switchTheme(theme: Theme, origin?: Origin) {
  const root = document.documentElement;
  root.dataset.themeSwitching = "";
  window.clearTimeout(switchTimer);
  switchTimer = window.setTimeout(() => {
    delete root.dataset.themeSwitching;
  }, THEME_SWITCH_MS + 60);

  applyTheme(theme, origin);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private contexts; the switch still applies.
  }
}

/** Re-syncs the theme when navigating between the site and the dark-only admin. */
export function restoreTheme(darkOnly: boolean) {
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Fall through to the dark default.
  }
  applyTheme(!darkOnly && saved === "light" ? "light" : "dark");
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => "dark");
}
