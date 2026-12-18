import { z } from "zod";
import { hasForbiddenChars } from "./text";
import { simulatorStateSchema } from "./simulator";

export const PRESET_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  perUser: 50, // setups par compte
} as const;

export const SHARE_LIMITS = {
  perPreset: 20, // comptes de partage par setup
  receivedPerUser: 100, // setups reçus par compte
} as const;

// messages d'erreur : clés de traduction
export const presetNameSchema = z
  .string()
  .trim()
  .min(PRESET_LIMITS.nameMin, "validation.min2")
  .max(PRESET_LIMITS.nameMax)
  .refine((v) => !hasForbiddenChars(v), "validation.forbiddenChars");

const idSchema = z.string().min(1).max(64);

// données reçues pour enregistrer un setup
export const savePresetSchema = z.strictObject({
  name: presetNameSchema,
  state: simulatorStateSchema,
  lensId: idSchema.nullable(),
  cameraProfileId: idSchema.nullable(),
});

export type SavePresetInput = z.infer<typeof savePresetSchema>;

// z.object : le formulaire ajoute ses champs
export const renamePresetSchema = z.object({
  id: idSchema,
  name: presetNameSchema,
});

export const presetIdSchema = idSchema;

// partage par email normalisé
export const sharePresetSchema = z.object({
  presetId: idSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "validation.email")
    .email("validation.email"),
});
