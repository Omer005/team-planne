"use client";

import { useSyncExternalStore } from "react";
import { getPrefsSnapshot, parsePrefs, savePrefs, subscribePrefs, type Prefs } from "@/lib/prefs";
import type { Role, Space } from "@/lib/types";

/**
 * Last selected space and role, persisted in localStorage.
 * The server snapshot is null (defaults), so there is no hydration mismatch.
 */
export function usePrefs() {
  const raw = useSyncExternalStore(subscribePrefs, getPrefsSnapshot, () => null);
  const prefs: Prefs = parsePrefs(raw);

  return {
    ...prefs,
    setSpace: (space: Space) => savePrefs({ ...prefs, space }),
    setRole: (role: Role) => savePrefs({ ...prefs, role }),
  };
}
