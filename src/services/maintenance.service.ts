import { prisma } from "@/lib/prisma";
import { purgeExpiredRateLimits } from "@/services/rate-limit.service";

const DAY = 24 * 60 * 60 * 1000;

// suppression des données techniques inutiles
export async function purgeExpiredData(now = new Date()) {
  const [rateLimits, resetTokens, apiTokens] = await Promise.all([
    purgeExpiredRateLimits(),
    // jetons expirés ou déjà utilisés
    prisma.passwordResetToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date(now.getTime() - DAY) } },
          { usedAt: { not: null } },
        ],
      },
    }),
    prisma.apiToken.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);

  return {
    rateLimits,
    resetTokens: resetTokens.count,
    apiTokens: apiTokens.count,
  };
}

// environ une fois sur vingt
export function maybePurge(probability = 0.05) {
  if (Math.random() >= probability) return;
  void purgeExpiredData().catch((e) => console.error("[purge]", e));
}
