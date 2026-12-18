import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

export const PASSWORD = "motdepasse-de-test";
// coût 4 : rapide pour les tests
const HASH = bcrypt.hashSync(PASSWORD, 4);

export async function makeUser(label = "user") {
  const id = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      name: `${label}-${id}`,
      email: `${label}-${id}@test.local`,
      passwordHash: HASH,
    },
  });
}

// supprime les comptes de test
export async function cleanup(userIds: string[]) {
  await prisma.rateLimit.deleteMany({
    where: { key: { contains: "@test.local" } },
  });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
}
