"use client";

import { useMemo } from "react";
import { parseStored, useStoredRaw } from "./local-store";
import { parseProgress, parseStreak } from "./records";
import { KEYS } from "./storage";
import { kstDay, liveStreak } from "./streak";

export type LocalProgress = {
  /** false in the static HTML, true once the browser has read saved data. */
  ready: boolean;
  done: Set<string>;
  streak: number;
  best: number;
};

/** Device-local lesson progress + streak, kept fresh across tabs and in-page updates. */
export function useProgress(): LocalProgress {
  const progress = useStoredRaw(KEYS.progress);
  const streak = useStoredRaw(KEYS.streak);
  return useMemo(() => {
    const state = parseStored(streak, parseStreak);
    return {
      ready: progress !== undefined,
      done: new Set(parseStored(progress, parseProgress).map((p) => p.slug)),
      streak: progress === undefined ? 0 : liveStreak(state, kstDay()),
      best: state.best,
    };
  }, [progress, streak]);
}
