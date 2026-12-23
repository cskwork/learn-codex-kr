"use client";

import { useSyncExternalStore } from "react";
import { kstDay } from "./streak";

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 15_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Today in KST, updated at midnight. `null` in the static HTML: the build date
 * must not be printed there, or every later visitor gets a stale day.
 */
export function useKstDay(): string | null {
  return useSyncExternalStore<string | null>(
    subscribe,
    () => kstDay(),
    () => null
  );
}
