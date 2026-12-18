"use client";

import { useMemo, useReducer } from "react";
import { computeReadout } from "@/lib/simulator/readout";
import {
  applySessionAction,
  INITIAL_SESSION,
  resolveSelection,
  type Catalog,
  type SessionAction,
  type SimulatorSession,
} from "@/lib/simulator/session";

// branche la logique pure sur React
export function useSimulator(catalog: Catalog, initial?: SimulatorSession) {
  const [session, dispatch] = useReducer(
    (current: SimulatorSession, action: SessionAction) =>
      applySessionAction(current, action, catalog),
    initial ?? INITIAL_SESSION,
  );

  const selection = useMemo(
    () => resolveSelection(session, catalog),
    [session, catalog],
  );
  const readout = useMemo(
    () => computeReadout(session.sim, selection.profile),
    [session.sim, selection.profile],
  );

  return {
    sim: session.sim,
    dispatch,
    profile: selection.profile,
    lens: selection.lens,
    readout,
  };
}
