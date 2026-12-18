import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PRESET_LIMITS,
  SHARE_LIMITS,
  type SavePresetInput,
} from "@/lib/validators/preset";

export class PresetNotFoundError extends Error {}
export class PresetLimitError extends Error {}
export class SelfShareError extends Error {}
export class ShareLimitError extends Error {}

const presetSelect = {
  id: true,
  name: true,
  isFavorite: true,
  state: true,
  createdAt: true,
  lensId: true,
  cameraProfileId: true,
} as const;

// Règle de sécurité du cahier des charges : un utilisateur ne lit et ne modifie
// que SES presets. Chaque requête ci-dessous filtre donc sur userId, jamais
// sur l'identifiant du preset seul.

export async function createPreset(userId: string, input: SavePresetInput) {
  const count = await prisma.simulationPreset.count({ where: { userId } });
  if (count >= PRESET_LIMITS.perUser) throw new PresetLimitError();

  // Un identifiant inconnu (objectif supprimé entre-temps) serait refusé par la
  // clé étrangère : on l'ignore plutôt que de faire échouer l'enregistrement.
  const [lens, profile] = await Promise.all([
    input.lensId
      ? prisma.lens.findUnique({
          where: { id: input.lensId },
          select: { id: true },
        })
      : null,
    input.cameraProfileId
      ? prisma.cameraProfile.findUnique({
          where: { id: input.cameraProfileId },
          select: { id: true },
        })
      : null,
  ]);

  return prisma.simulationPreset.create({
    data: {
      userId,
      name: input.name,
      state: input.state as Prisma.InputJsonObject,
      lensId: lens?.id ?? null,
      cameraProfileId: profile?.id ?? null,
    },
    select: presetSelect,
  });
}

// Les favoris d'abord, puis les plus récents.
export async function listPresets(userId: string) {
  return prisma.simulationPreset.findMany({
    where: { userId },
    orderBy: [{ isFavorite: "desc" }, { createdAt: "desc" }],
    select: {
      ...presetSelect,
      lens: { select: { brand: true, model: true } },
      cameraProfile: { select: { name: true } },
      // avec qui le setup est partagé (visible par son propriétaire seulement)
      shares: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          recipient: { select: { name: true, email: true } },
        },
      },
    },
  });
}

// null si le preset n'existe pas OU appartient à quelqu'un d'autre : on ne
// révèle jamais l'existence du preset d'un autre compte.
export async function getPreset(userId: string, id: string) {
  return prisma.simulationPreset.findFirst({
    where: { id, userId },
    select: presetSelect,
  });
}

export async function renamePreset(userId: string, id: string, name: string) {
  const result = await prisma.simulationPreset.updateMany({
    where: { id, userId },
    data: { name },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}

export async function setPresetFavorite(
  userId: string,
  id: string,
  isFavorite: boolean,
) {
  const result = await prisma.simulationPreset.updateMany({
    where: { id, userId },
    data: { isFavorite },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}

export async function deletePreset(userId: string, id: string) {
  const result = await prisma.simulationPreset.deleteMany({
    where: { id, userId },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}

// ---------------------------------------------------------------------------
// Partage entre comptes
//
// Règles : seul le propriétaire partage ; le destinataire lit et peut en garder
// une copie, jamais modifier l'original. Chaque requête filtre sur le compte
// qui agit (ownerId ou recipientId), jamais sur l'identifiant du setup seul.
// ---------------------------------------------------------------------------

// Partage un setup avec le compte portant cet email.
//
// La réponse ne dit JAMAIS si l'email correspond à un compte : sans quoi la
// fonction permettrait de deviner qui est inscrit (même principe que le mot de
// passe oublié). Un compte inconnu, supprimé, ou qui a atteint son maximum de
// setups reçus ne produit donc ni erreur ni partage. Seules les erreurs qui ne
// révèlent rien sont renvoyées : son propre compte, et la limite de partages de
// ce setup (une donnée du propriétaire).
export async function sharePreset(
  ownerId: string,
  presetId: string,
  recipientEmail: string,
) {
  const preset = await prisma.simulationPreset.findFirst({
    where: { id: presetId, userId: ownerId },
    select: { id: true, _count: { select: { shares: true } } },
  });
  if (!preset) throw new PresetNotFoundError();
  // contrôlée avant de chercher le compte, pour ne rien laisser deviner
  if (preset._count.shares >= SHARE_LIMITS.perPreset) throw new ShareLimitError();

  const recipient = await prisma.user.findUnique({
    where: { email: recipientEmail },
    select: { id: true, deletedAt: true },
  });
  if (recipient && recipient.id === ownerId) throw new SelfShareError();
  if (!recipient || recipient.deletedAt) return;

  const received = await prisma.presetShare.count({
    where: { recipientId: recipient.id },
  });
  if (received >= SHARE_LIMITS.receivedPerUser) return;

  // déjà partagé : rien à faire, l'appel est répétable sans effet
  await prisma.presetShare.upsert({
    where: { presetId_recipientId: { presetId, recipientId: recipient.id } },
    create: { presetId, recipientId: recipient.id },
    update: {},
  });
}

// Le propriétaire retire l'accès d'un destinataire.
export async function revokeShare(
  ownerId: string,
  presetId: string,
  shareId: string,
) {
  const result = await prisma.presetShare.deleteMany({
    where: { id: shareId, presetId, preset: { userId: ownerId } },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}

// Les setups que d'autres comptes ont partagés avec moi, les plus récents d'abord.
export async function listReceivedPresets(userId: string) {
  return prisma.presetShare.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      preset: {
        select: {
          id: true,
          name: true,
          state: true,
          lens: { select: { brand: true, model: true } },
          cameraProfile: { select: { name: true } },
          user: { select: { name: true } },
        },
      },
    },
  });
}

// Un setup partagé avec moi, pour l'ouvrir dans le simulateur. null s'il ne
// l'est pas : on ne distingue pas « n'existe pas » de « pas pour toi ».
export async function getSharedPreset(userId: string, presetId: string) {
  const share = await prisma.presetShare.findUnique({
    where: { presetId_recipientId: { presetId, recipientId: userId } },
    select: {
      preset: {
        select: { ...presetSelect, user: { select: { name: true } } },
      },
    },
  });
  return share?.preset ?? null;
}

// Garde une copie d'un setup partagé parmi les siens (le partage reste).
export async function copySharedPreset(userId: string, presetId: string) {
  const shared = await getSharedPreset(userId, presetId);
  if (!shared) throw new PresetNotFoundError();

  const count = await prisma.simulationPreset.count({ where: { userId } });
  if (count >= PRESET_LIMITS.perUser) throw new PresetLimitError();

  return prisma.simulationPreset.create({
    data: {
      userId,
      name: shared.name,
      state: shared.state as Prisma.InputJsonObject,
      lensId: shared.lensId,
      cameraProfileId: shared.cameraProfileId,
    },
    select: presetSelect,
  });
}

// Retire un setup de sa liste de setups reçus (l'original reste à son auteur).
export async function dismissSharedPreset(userId: string, presetId: string) {
  const result = await prisma.presetShare.deleteMany({
    where: { presetId, recipientId: userId },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}
