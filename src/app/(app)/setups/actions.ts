"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { requireUser } from "@/lib/session";
import { firstIssueMessage } from "@/lib/validators/messages";
import {
  PRESET_LIMITS,
  SHARE_LIMITS,
  presetIdSchema,
  renamePresetSchema,
  savePresetSchema,
  sharePresetSchema,
} from "@/lib/validators/preset";
import {
  PresetLimitError,
  PresetNotFoundError,
  SelfShareError,
  ShareLimitError,
  copySharedPreset,
  createPreset,
  deletePreset,
  dismissSharedPreset,
  renamePreset,
  revokeShare,
  setPresetFavorite,
  sharePreset,
} from "@/services/preset.service";

export type PresetResult = { error?: string; success?: string; id?: string };

// Enregistre l'état courant du simulateur. `input` vient du navigateur : il est
// entièrement revalidé ici.
export async function savePresetAction(input: unknown): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = savePresetSchema.safeParse(input);
  if (!parsed.success) return { error: firstIssueMessage(t, parsed.error) };

  try {
    const preset = await createPreset(user.id, parsed.data);
    revalidatePath("/setups");
    return { success: t("setups.saved"), id: preset.id };
  } catch (e) {
    if (e instanceof PresetLimitError)
      return { error: t("setups.limitReached", { count: PRESET_LIMITS.perUser }) };
    throw e;
  }
}

export async function renamePresetAction(
  _prev: PresetResult | undefined,
  formData: FormData,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = renamePresetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstIssueMessage(t, parsed.error) };

  try {
    await renamePreset(user.id, parsed.data.id, parsed.data.name);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    throw e;
  }
  revalidatePath("/setups");
  return { success: t("setups.renamed") };
}

export async function togglePresetFavoriteAction(
  id: string,
  isFavorite: boolean,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = presetIdSchema.safeParse(id);
  if (!parsed.success) return { error: t("validation.invalid") };

  try {
    await setPresetFavorite(user.id, parsed.data, isFavorite === true);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    throw e;
  }
  revalidatePath("/setups");
  return {};
}

export async function deletePresetAction(id: string): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = presetIdSchema.safeParse(id);
  if (!parsed.success) return { error: t("validation.invalid") };

  try {
    await deletePreset(user.id, parsed.data);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    throw e;
  }
  revalidatePath("/setups");
  return { success: t("setups.deleted") };
}

// Partage un de MES setups avec le compte qui a cet email. Le message de succès
// est le même que le compte existe ou non (voir sharePreset).
export async function sharePresetAction(
  _prev: PresetResult | undefined,
  formData: FormData,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = sharePresetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstIssueMessage(t, parsed.error) };

  try {
    await sharePreset(user.id, parsed.data.presetId, parsed.data.email);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    if (e instanceof SelfShareError) return { error: t("setups.share.self") };
    if (e instanceof ShareLimitError)
      return { error: t("setups.share.limit", { count: SHARE_LIMITS.perPreset }) };
    throw e;
  }
  revalidatePath("/setups");
  return { success: t("setups.share.sent") };
}

export async function revokeShareAction(
  presetId: string,
  shareId: string,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const ids = [presetIdSchema.safeParse(presetId), presetIdSchema.safeParse(shareId)];
  if (!ids[0].success || !ids[1].success) return { error: t("validation.invalid") };

  try {
    await revokeShare(user.id, ids[0].data, ids[1].data);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    throw e;
  }
  revalidatePath("/setups");
  return { success: t("setups.share.revoked") };
}

// Un setup reçu : en garder une copie parmi les siens.
export async function copySharedPresetAction(
  presetId: string,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = presetIdSchema.safeParse(presetId);
  if (!parsed.success) return { error: t("validation.invalid") };

  try {
    const copy = await copySharedPreset(user.id, parsed.data);
    revalidatePath("/setups");
    return { success: t("setups.received.copied"), id: copy.id };
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    if (e instanceof PresetLimitError)
      return { error: t("setups.limitReached", { count: PRESET_LIMITS.perUser }) };
    throw e;
  }
}

// Un setup reçu : le retirer de sa liste.
export async function dismissSharedPresetAction(
  presetId: string,
): Promise<PresetResult> {
  const [user, t] = await Promise.all([requireUser(), getT()]);
  const parsed = presetIdSchema.safeParse(presetId);
  if (!parsed.success) return { error: t("validation.invalid") };

  try {
    await dismissSharedPreset(user.id, parsed.data);
  } catch (e) {
    if (e instanceof PresetNotFoundError) return { error: t("setups.notFound") };
    throw e;
  }
  revalidatePath("/setups");
  return { success: t("setups.received.dismissed") };
}
