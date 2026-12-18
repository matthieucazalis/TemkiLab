"use client";

import { useEffect } from "react";
import { useHapticsEnabled } from "@/i18n/client";

// vibrations (API Vibration, Android)
const PATTERNS = {
  light: 10,
  success: [15, 60, 15],
  error: [40, 40, 40],
} as const;

export type HapticKind = keyof typeof PATTERNS;

export function vibrate(kind: HapticKind) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  const pattern = PATTERNS[kind];
  navigator.vibrate(pattern as number | number[]);
}

// vibre au clic sur tout élément data-haptic
export function HapticsListener() {
  const enabled = useHapticsEnabled();

  useEffect(() => {
    if (!enabled) return;
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-haptic]",
      );
      const kind = target?.dataset.haptic as HapticKind | undefined;
      if (kind && kind in PATTERNS) vibrate(kind);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [enabled]);

  return null;
}
