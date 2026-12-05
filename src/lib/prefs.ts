import type { Role, Space } from "./types";

/** Remembers the last selected space and role in localStorage. */

export type Prefs = { space: Space; role: Role };

export const DEFAULT_PREFS: Prefs = { space: "personal", role: "owner" };

const KEY = "team-planner:prefs";
const listeners = new Set<() => void>();

export function subscribePrefs(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Returns the raw stored string so React can compare snapshots cheaply. */
export function getPrefsSnapshot(): string | null {
  return localStorage.getItem(KEY);
}

export function parsePrefs(raw: string | null): Prefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const value = JSON.parse(raw) as Partial<Prefs>;
    return {
      space: value.space === "team" ? "team" : "personal",
      role: value.role === "member" || value.role === "guest" ? value.role : "owner",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: Prefs): void {
  localStorage.setItem(KEY, JSON.stringify(prefs));
  listeners.forEach((listener) => listener());
}
