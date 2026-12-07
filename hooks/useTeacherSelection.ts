"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { SELECTION_KEY } from "./useQuickCheck";
import { NOT_LISTED, readStoredSelection, type TeacherCatalogVM, type TeacherSelection } from "@/lib/teacher-view";

/**
 * The teacher selection (round 4, 10.1): its own sessionStorage key, checked
 * against the catalog on every read — an unknown or withdrawn task falls back
 * to official only. The server snapshot is "nothing stored", so hydration
 * always paints the default first and a wrong chip can never flash; the stored
 * value arrives in the render right after. "Start over" and the crash restart
 * clear it (clearSession removes the key). `ready` is true once the stored
 * value has been read, so nothing downstream acts on the pre-restore default.
 */

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
// When storage is blocked the choice still holds for this page, in memory.
let memory: string | null = null;
const readStored = (): string | null => {
  try {
    return sessionStorage.getItem(SELECTION_KEY);
  } catch {
    return memory;
  }
};

export function useTeacherSelection(catalog: TeacherCatalogVM, enabled = true) {
  const read = useCallback(() => enabled ? readStored() : null, [enabled]);
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  const { selection, notListed } = useMemo(() => readStoredSelection(raw, catalog), [raw, catalog]);

  const store = useCallback((value: string | null) => {
    if (!enabled) return;
    memory = value;
    try {
      if (value) sessionStorage.setItem(SELECTION_KEY, value);
      else sessionStorage.removeItem(SELECTION_KEY);
    } catch {
      // storage unavailable: the in-memory copy above carries it
    }
    for (const l of listeners) l();
  }, [enabled]);
  const choose = useCallback((next: TeacherSelection | null) => store(next ? JSON.stringify(next) : null), [store]);
  // A2 fix round 1, U10: "My school isn't listed", kept in this tab only
  const chooseNotListed = useCallback(() => store(JSON.stringify(NOT_LISTED)), [store]);

  return { selection, notListed, choose, chooseNotListed, ready };
}
