// choix proposés par les commandes
import type { LensConstraint } from "./reducer";
import type { SimulatorState } from "@/lib/validators/simulator";

// focale de la scène de référence (24x36)
export const REFERENCE_FOCAL_EQ = 24;

// plage du curseur en mode Général
export const GENERAL_FOCAL_RANGE = { min: 10, max: 600 } as const;

// ouvertures usuelles
export const STANDARD_APERTURES = [
  1, 1.2, 1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22,
] as const;

type Mode = SimulatorState["mode"];

export type FocalRange = { min: number; max: number; locked: boolean };

// plage de focale selon l'objectif
export function focalRange(
  mode: Mode,
  lens: LensConstraint | null,
): FocalRange {
  if (mode === "PROFILE" && lens) {
    return {
      min: lens.focalMin,
      max: lens.focalMax,
      locked: lens.focalMin === lens.focalMax,
    };
  }
  return { ...GENERAL_FOCAL_RANGE, locked: false };
}

// ouverture maximale permise
export function apertureFloor(
  mode: Mode,
  lens: LensConstraint | null,
): number | null {
  return mode === "PROFILE" && lens ? lens.maxAperture : null;
}

// liste croissante des ouvertures proposées
export function availableApertures(
  floor: number | null,
  current?: number,
): number[] {
  const values = new Set<number>(
    STANDARD_APERTURES.filter((value) => floor === null || value >= floor),
  );
  if (floor !== null) values.add(floor);
  if (current !== undefined) values.add(current);
  return [...values].sort((a, b) => a - b);
}
