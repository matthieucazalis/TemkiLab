"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { useT } from "@/i18n/client";

export function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(registerAction, undefined);
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";

  return (
    <AuthFormShell
      title={t("auth.registerTitle")}
      subtitle={t("auth.registerSubtitle")}
    >
      <form action={action} className="space-y-4">
        {callbackUrl && (
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
        )}
        <div className="space-y-2">
          <Label htmlFor="name">{t("auth.name")}</Label>
          <Input
            className="h-11 rounded-xl"
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input
            className="h-11 rounded-xl"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.password")}</Label>
          <Input
            className="h-11 rounded-xl"
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />
          <p className="text-xs text-muted-foreground">
            {t("auth.passwordHint")}
          </p>
        </div>
        {state?.error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {state.error}
          </p>
        )}
        <Button
          type="submit"
          className="h-11 w-full rounded-xl"
          disabled={pending}
        >
          {pending ? t("auth.registering") : t("auth.register")}
        </Button>
        <p className="text-center text-sm">
          {t("auth.hasAccount")}{" "}
          <Link
            href={loginHref}
            className="font-medium text-primary underline underline-offset-4"
          >
            {t("auth.login")}
          </Link>
        </p>
      </form>
    </AuthFormShell>
  );
}
