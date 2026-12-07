import type { ReactNode } from "react";

export const authStack = "space-y-5 [@media(max-height:720px)]:space-y-4";

export const authInput =
  "h-12 [@media(max-height:720px)]:h-11 rounded-xl border-auth-field bg-auth-surface px-4 text-base text-auth-fg placeholder:text-auth-muted focus-visible:border-auth-accent focus-visible:ring-auth-accent/25 dark:bg-auth-surface md:text-base";

export const authLabel = "text-sm font-medium text-auth-fg";

export const authButton =
  "h-12 [@media(max-height:720px)]:h-11 w-full rounded-full bg-auth-accent text-base font-medium text-auth-accent-fg hover:bg-auth-accent/90 focus-visible:ring-auth-accent/40 disabled:opacity-60";

export const authLink =
  "font-medium text-auth-fg underline decoration-auth-field underline-offset-4 hover:decoration-auth-fg focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-accent";

export function AuthIntro({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8 space-y-2 [@media(max-height:720px)]:mb-5">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl [@media(max-height:720px)]:sm:text-3xl">
        {title}
      </h1>
      {subtitle && <p className="text-base text-auth-muted">{subtitle}</p>}
    </div>
  );
}

export function AuthNote({
  tone,
  children,
}: {
  tone: "success" | "error";
  children: ReactNode;
}) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-sm ${
        tone === "error"
          ? "bg-red-600/10 text-red-800 dark:text-red-300"
          : "bg-green-600/10 text-green-800 dark:text-green-300"
      }`}
    >
      {children}
    </p>
  );
}
