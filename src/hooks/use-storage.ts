"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

// comme useState, avec sauvegarde dans le navigateur
const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useStorage<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
  enabled = true,
) {
  const raw = useSyncExternalStore(
    subscribe,
    () => (enabled ? read(key) : null),
    () => null,
  );

  const stored = useMemo<T | undefined>(() => {
    if (raw === null) return undefined;
    try {
      const parsed: unknown = JSON.parse(raw);
      return validate(parsed) ? parsed : undefined;
    } catch {
      return undefined; // JSON invalide
    }
  }, [raw, validate]);

  // modifications de la session en cours
  const [edited, setEdited] = useState<T | undefined>(undefined);
  const value = edited ?? stored ?? initial;

  const setValue = useCallback(
    (update: T | ((previous: T) => T)) => {
      const next =
        typeof update === "function"
          ? (update as (previous: T) => T)(value)
          : update;
      setEdited(next);
      if (!enabled) return;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
      // erreur ignorée
      }
    },
    [enabled, key, value],
  );

  // efface le brouillon et revient au départ
  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
    // erreur ignorée
    }
    setEdited(undefined);
  }, [key]);

  return {
    value,
    setValue,
    reset,
    restored: stored !== undefined && edited === undefined,
  };
}
