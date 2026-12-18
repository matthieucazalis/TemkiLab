"use client";

import { useEffect } from "react";

export function ClearDraft({ storageKey }: { storageKey: string }) {
  useEffect(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
    // erreur ignorée
    }
  }, [storageKey]);
  return null;
}
