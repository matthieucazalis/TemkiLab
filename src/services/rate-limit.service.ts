import { prisma } from "@/lib/prisma";
import {
  LOGIN_LIMITS,
  RESET_LIMITS,
  WINDOW_MS,
  isLimitReached,
  isWindowExpired,
} from "@/lib/rate-limit";

const emailKey = (email: string) => `login:email:${email.toLowerCase()}`;
const ipKey = (ip: string) => `login:ip:${ip}`;

async function currentCount(key: string) {
  const row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || isWindowExpired(row.windowStart)) return 0;
  return row.count;
}

// requête atomique pour compter les tentatives
async function increment(key: string) {
  const now = new Date();
  const expiredBefore = new Date(now.getTime() - WINDOW_MS);
  await prisma.$executeRaw`
    INSERT INTO "RateLimit" ("key", "count", "windowStart")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimit"."windowStart" <= ${expiredBefore} THEN 1
        ELSE "RateLimit"."count" + 1
      END,
      "windowStart" = CASE
        WHEN "RateLimit"."windowStart" <= ${expiredBefore} THEN ${now}
        ELSE "RateLimit"."windowStart"
      END`;
}

export async function isLoginBlocked(email: string, ip: string | null) {
  const [byEmail, byIp] = await Promise.all([
    currentCount(emailKey(email)),
    ip ? currentCount(ipKey(ip)) : Promise.resolve(0),
  ]);
  return (
    isLimitReached(byEmail, LOGIN_LIMITS.perEmail) ||
    isLimitReached(byIp, LOGIN_LIMITS.perIp)
  );
}

export async function registerLoginFailure(email: string, ip: string | null) {
  await Promise.all([
    increment(emailKey(email)),
    ip ? increment(ipKey(ip)) : Promise.resolve(),
  ]);
}

// connexion réussie : remise à zéro de l'email
export async function resetLoginAttempts(email: string) {
  await prisma.rateLimit.deleteMany({ where: { key: emailKey(email) } });
}

const resetEmailKey = (email: string) => `reset:email:${email.toLowerCase()}`;
const resetIpKey = (ip: string) => `reset:ip:${ip}`;

// chaque demande compte, compte existant ou non
export async function consumePasswordResetQuota(
  email: string,
  ip: string | null,
) {
  const [byEmail, byIp] = await Promise.all([
    currentCount(resetEmailKey(email)),
    ip ? currentCount(resetIpKey(ip)) : Promise.resolve(0),
  ]);
  const blocked =
    isLimitReached(byEmail, RESET_LIMITS.perEmail) ||
    isLimitReached(byIp, RESET_LIMITS.perIp);

  await Promise.all([
    increment(resetEmailKey(email)),
    ip ? increment(resetIpKey(ip)) : Promise.resolve(),
  ]);
  return blocked;
}

// supprime les compteurs expirés
export async function purgeExpiredRateLimits() {
  const expiredBefore = new Date(Date.now() - WINDOW_MS);
  const { count } = await prisma.rateLimit.deleteMany({
    where: { windowStart: { lte: expiredBefore } },
  });
  return count;
}

// quota générique à fenêtre fixe
export async function consumeQuota(
  key: string,
  max: number,
  windowMs: number,
): Promise<boolean> {
  const now = new Date();
  const expiredBefore = new Date(now.getTime() - windowMs);
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "windowStart")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimit"."windowStart" <= ${expiredBefore} THEN 1
        ELSE "RateLimit"."count" + 1
      END,
      "windowStart" = CASE
        WHEN "RateLimit"."windowStart" <= ${expiredBefore} THEN ${now}
        ELSE "RateLimit"."windowStart"
      END
    RETURNING "count"`;
  return (rows[0]?.count ?? 1) > max;
}
