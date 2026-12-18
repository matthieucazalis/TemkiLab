import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// vérifie que le compte existe toujours
const accountState = cache((id: string) =>
  prisma.user.findUnique({ where: { id }, select: { deletedAt: true } }),
);

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const account = await accountState(session.user.id);
  if (!account || account.deletedAt) redirect("/session-expired");

  return session.user;
}
