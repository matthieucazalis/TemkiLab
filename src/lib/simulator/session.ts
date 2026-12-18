// session = état du simulateur + choix du catalogue
import {
  applyAction,
  normalizeState,
  type LensConstraint,
  type ProfileConstraint,
  type SimulatorAction,
  type SimulatorConstraints,
} from "./reducer";
import type { SensorKind } from "./readout";
import {
  DEFAULT_SIMULATOR_STATE,
  type SimulatorState,
} from "@/lib/validators/simulator";

// ligne du catalogue (champs utilisés seulement)
export type CatalogProfile = ProfileConstraint & {
  id: string;
  name: string;
  sensorType: SensorKind;
  hasStabilization: boolean;
  stabilizationStops: number;
};

export type CatalogLens = LensConstraint & {
  id: string;
  brand: string;
  model: string;
  type: "ZOOM" | "PRIME";
  coverage: SensorKind | null;
};

export type Catalog = {
  profiles: readonly CatalogProfile[];
  lenses: readonly CatalogLens[];
};

export type SimulatorSession = {
  sim: SimulatorState;
  profileId: string | null;
  lensId: string | null;
};

export type SessionAction =
  | SimulatorAction
  | { type: "selectProfile"; id: string | null }
  | { type: "selectLens"; id: string | null }
  | { type: "reset" };

export const INITIAL_SESSION: SimulatorSession = {
  sim: DEFAULT_SIMULATOR_STATE,
  profileId: null,
  lensId: null,
};

export type Selection = {
  profile: CatalogProfile | null;
  lens: CatalogLens | null;
  constraints: SimulatorConstraints;
};

// retrouve le boîtier et l'objectif choisis
export function resolveSelection(
  session: SimulatorSession,
  catalog: Catalog,
): Selection {
  const profile =
    catalog.profiles.find((p) => p.id === session.profileId) ?? null;
  const lens = catalog.lenses.find((l) => l.id === session.lensId) ?? null;
  return { profile, lens, constraints: { profile, lens } };
}

export function applySessionAction(
  session: SimulatorSession,
  action: SessionAction,
  catalog: Catalog,
): SimulatorSession {
  switch (action.type) {
    case "reset":
      return INITIAL_SESSION;

    case "setScene": {
      const { constraints } = resolveSelection(session, catalog);
      let sim = applyAction(session.sim, action, constraints);
      // autre décor : on repart du sujet
      if (sim.sceneId !== session.sim.sceneId) {
        sim = applyAction(
          sim,
          { type: "setFocusPoint", point: undefined },
          constraints,
        );
      }
      return sim === session.sim ? session : { ...session, sim };
    }

    case "selectProfile": {
      const known = catalog.profiles.some((p) => p.id === action.id);
      if (action.id !== null && !known) return session;
      const next = { ...session, profileId: action.id };
      // remet l'état dans les règles du boîtier
      const { constraints } = resolveSelection(next, catalog);
      return { ...next, sim: normalizeState(next.sim, constraints) };
    }

    case "selectLens": {
      const known = catalog.lenses.some((l) => l.id === action.id);
      if (action.id !== null && !known) return session;
      const next = { ...session, lensId: action.id };
      // replace focale et ouverture dans la plage
      const { constraints } = resolveSelection(next, catalog);
      return { ...next, sim: normalizeState(next.sim, constraints) };
    }

    default: {
      const { constraints } = resolveSelection(session, catalog);
      const sim = applyAction(session.sim, action, constraints);
      // même référence si rien ne change
      return sim === session.sim ? session : { ...session, sim };
    }
  }
}
