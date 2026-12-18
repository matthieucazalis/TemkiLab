import bcrypt from "bcryptjs";
import { DELETED_USER_NAME } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { WrongPasswordError } from "@/services/user.service";

export async function setAvatar(userId: string, dataUrl: string | null) {
  await prisma.user.update({
    where: { id: userId },
    data: { avatar: dataUrl },
  });
}

// droit à l'effacement : anonymisation
export async function deleteAccount(userId: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) throw new WrongPasswordError();
  if (!(await bcrypt.compare(password, user.passwordHash)))
    throw new WrongPasswordError();

  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.deleteMany({ where: { userId } });
    await tx.apiToken.deleteMany({ where: { userId } });
    // supprime les setups du compte
    await tx.simulationPreset.deleteMany({ where: { userId } });
    // supprime aussi les partages reçus
    await tx.presetShare.deleteMany({ where: { recipientId: userId } });

    await tx.user.update({
      where: { id: userId },
      data: {
        name: DELETED_USER_NAME,
        email: `deleted-${userId}@deleted.invalid`,
        // empreinte invalide : connexion impossible
        passwordHash: "!deleted",
        avatar: null,
        locale: null,
        theme: null,
        deletedAt: new Date(),
      },
    });
  });
}

// export des données du compte (RGPD)
export async function exportUserData(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      locale: true,
      theme: true,
      haptics: true,
      avatar: true,
    },
  });

  const presets = await prisma.simulationPreset.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: {
      name: true,
      isFavorite: true,
      state: true,
      createdAt: true,
      lens: { select: { brand: true, model: true } },
      cameraProfile: { select: { name: true } },
      // nombre de comptes de partage, sans emails
      _count: { select: { shares: true } },
    },
  });
  const sharedWithMe = await prisma.presetShare.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: "asc" },
    select: {
      createdAt: true,
      preset: { select: { name: true, user: { select: { name: true } } } },
    },
  });

  const { avatar, ...profile } = user;
  return {
    exportedAt: new Date().toISOString(),
    profile: { ...profile, hasAvatar: avatar !== null },
    presets,
    sharedWithMe: sharedWithMe.map((share) => ({
      presetName: share.preset.name,
      sharedBy: share.preset.user.name,
      receivedAt: share.createdAt,
    })),
  };
}
