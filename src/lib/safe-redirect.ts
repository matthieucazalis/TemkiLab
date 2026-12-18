// redirection après connexion, validée
const FALLBACK = "/";

export function safeCallbackPath(
  value: FormDataEntryValue | string | string[] | null | undefined,
  fallback: string = FALLBACK,
) {
  if (typeof value !== "string" || value.length > 500) return fallback;
  if (value.startsWith("//") || value.includes("\\")) return fallback;

  let url: URL;
  try {
    url = new URL(value, "http://placeholder.invalid");
  } catch {
    return fallback;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return fallback;

  // on garde seulement le chemin
  const path = url.pathname + url.search;
  if (!path.startsWith("/") || path.startsWith("//")) return fallback;
  if (/^\/(login|register)(\/|\?|$)/.test(path)) return fallback;
  return path;
}
