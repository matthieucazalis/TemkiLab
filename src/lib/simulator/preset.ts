// setup enregistré <-> session du simulateur
import { normalizeState } from "./reducer";
import {
  INITIAL_SESSION,
  resolveSelection,
  type Catalog,
  type SimulatorSession,
} from "./session";
import {
  simulatorStateSchema,
  type SimulatorState,
} from "@/lib/validators/simulator";

// ce que la base conserve d'un setup
export type StoredPreset = {
  state: unknown;
  lensId: string | null;
  cameraProfileId: string | null;
};

// état lisible d'un setup, sinon null
export function parsePresetState(state: unknown): SimulatorState | null {
  const parsed = simulatorStateSchema.safeParse(state);
  return parsed.success ? parsed.data : null;
}

// retrouve les réglages d'un setup
export function restoreSession(
  preset: StoredPreset,
  catalog: Catalog,
): SimulatorSession {
  const sim = parsePresetState(preset.state);
  if (!sim) return INITIAL_SESSION;

  const session: SimulatorSession = {
    sim,
    profileId:
      catalog.profiles.find((p) => p.id === preset.cameraProfileId)?.id ?? null,
    lensId: catalog.lenses.find((l) => l.id === preset.lensId)?.id ?? null,
  };
  const { constraints } = resolveSelection(session, catalog);
  return { ...session, sim: normalizeState(session.sim, constraints) };
}

export type PresetSummary = {
  sceneId: string;
  mode: SimulatorState["mode"];
  focal: number;
  aperture: number;
  ratio: string;
  orientation: SimulatorState["ratio"]["orientation"];
};

// réglages affichés sur une vignette
export function summarizePreset(state: unknown): PresetSummary | null {
  const sim = parsePresetState(state);
  if (!sim) return null;
  return {
    sceneId: sim.sceneId,
    mode: sim.mode,
    focal: sim.focal,
    aperture: sim.aperture,
    ratio: sim.ratio.value,
    orientation: sim.ratio.orientation,
  };
}
