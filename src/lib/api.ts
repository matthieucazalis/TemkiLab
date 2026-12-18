import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { authenticateApiToken } from "@/services/api-token.service";

// format d'erreur unique de l'API
export function apiError(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function apiJson(data: unknown) {
  return Response.json(data, {
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

type Handler<P> = (ctx: {
  userId: string;
  params: P;
  request: Request;
}) => Promise<Response>;

// lecture du JSON avec taille maximale
export async function readJson(
  request: Request,
  maxChars = 20_000,
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; reason: "too_large" | "invalid_json" }
> {
  const text = await request.text();
  if (text.length > maxChars) return { ok: false, reason: "too_large" };
  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, reason: "invalid_json" };
  }
}

export function badBody(reason: "too_large" | "invalid_json") {
  return reason === "too_large"
    ? apiError(413, "payload_too_large", "Request body too large.")
    : apiError(400, "invalid_json", "Request body must be valid JSON.");
}

// erreurs métier traduites en réponses HTTP
function domainError(e: unknown): Response | null {
  void e;
  return null;
}

// enveloppe commune : authentification et erreurs
export function withUser<P = Record<string, never>>(handler: Handler<P>) {
  return async (
    request: Request,
    context: { params: Promise<P> },
  ): Promise<Response> => {
    const bearer = /^Bearer\s+(\S+)$/i.exec(
      request.headers.get("authorization") ?? "",
    )?.[1];

    let userId: string | null = null;
    if (bearer) {
      userId = await authenticateApiToken(bearer);
    } else {
      const session = await auth();
      const id = session?.user?.id;
      if (id) {
        const account = await prisma.user.findUnique({
          where: { id },
          select: { deletedAt: true },
        });
        if (account && !account.deletedAt) userId = id;
      }
      if (userId && !["GET", "HEAD"].includes(request.method))
        return apiError(
          403,
          "token_required",
          "Write requests require a bearer token.",
        );
    }
    if (!userId)
      return apiError(401, "unauthenticated", "Authentication required.");

    try {
      return await handler({ userId, params: await context.params, request });
    } catch (e) {
      const mapped = domainError(e);
      if (mapped) return mapped;
      console.error("[api]", e);
      return apiError(500, "internal_error", "Unexpected error.");
    }
  };
}
