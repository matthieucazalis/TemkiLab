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

// chaque requête filtre sur le propriétaire
export async function createPreset(userId: string, input: SavePresetInput) {
  const count = await prisma.simulationPreset.count({ where: { userId } });
  if (count >= PRESET_LIMITS.perUser) throw new PresetLimitError();

  // identifiant inconnu ignoré (clé étrangère)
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

// favoris d'abord, puis récents
export async function listPresets(userId: string) {
  return prisma.simulationPreset.findMany({
    where: { userId },
    orderBy: [{ isFavorite: "desc" }, { createdAt: "desc" }],
    select: {
      ...presetSelect,
      lens: { select: { brand: true, model: true } },
      cameraProfile: { select: { name: true } },
      // destinataires (visibles du propriétaire seul)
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

// null si absent ou à quelqu'un d'autre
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

// partage entre comptes
// partage par email, réponse neutre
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
  // limite vérifiée avant la recherche du compte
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

  // déjà partagé : sans effet
  await prisma.presetShare.upsert({
    where: { presetId_recipientId: { presetId, recipientId: recipient.id } },
    create: { presetId, recipientId: recipient.id },
    update: {},
  });
}

// retire l'accès d'un destinataire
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

// setups reçus, du plus récent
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

// setup reçu, pour l'ouvrir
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

// copie d'un setup reçu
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

// retire un setup reçu
export async function dismissSharedPreset(userId: string, presetId: string) {
  const result = await prisma.presetShare.deleteMany({
    where: { presetId, recipientId: userId },
  });
  if (result.count === 0) throw new PresetNotFoundError();
}
