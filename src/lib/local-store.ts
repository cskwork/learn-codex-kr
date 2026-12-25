"use client";

// The only module that touches localStorage. When the browser refuses a write
// (private mode, blocked or full storage) the value lives in memory, so the page
// keeps working until it is closed.
import { useSyncExternalStore } from "react";

/** Fired on window whenever saved data changes in this tab. */
const CHANGE_EVENT = "lck:progress";

const memory = new Map<string, string>();

export function readRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  const held = memory.get(key);
  if (held !== undefined) return held;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false when the value could only be kept in memory. */
export function writeRaw(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  let saved = true;
  try {
    window.localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
    saved = false;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return saved;
}

/** Forget saved values, including any that could only be kept in memory. */
export function removeRaw(keys: readonly string[]): void {
  if (typeof window === "undefined") return;
  for (const key of keys) {
    memory.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage is blocked, so the value only ever lived in memory.
    }
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function parseJson(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function readJson<T>(key: string, parse: (value: unknown) => T): T {
  return parse(parseJson(readRaw(key)));
}

export function writeJson(key: string, value: unknown): boolean {
  return writeRaw(key, JSON.stringify(value));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Saved JSON text, kept fresh across tabs. `undefined` until the browser has taken over from the static HTML. */
export function useStoredRaw(key: string): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => readRaw(key),
    () => undefined
  );
}

/** Parse a value returned by `useStoredRaw`. */
export function parseStored<T>(raw: string | null | undefined, parse: (value: unknown) => T): T {
  return parse(parseJson(raw ?? null));
}
