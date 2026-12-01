"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { useT } from "@/i18n/client";

export function LoginForm({
  registered,
  deleted,
  reset,
  callbackUrl,
}: {
  registered: boolean;
  deleted: boolean;
  reset: boolean;
  callbackUrl?: string;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(loginAction, undefined);
  const registerHref = callbackUrl
    ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/register";

  return (
    <AuthFormShell
      title={t("auth.loginTitle")}
      subtitle={t("auth.loginSubtitle")}
    >
      <form action={action} className="space-y-4">
        {callbackUrl && (
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
        )}
        {registered && (
          <p
            className="text-sm text-green-600 dark:text-green-400"
            role="status"
          >
            {t("auth.registered")}
          </p>
        )}
        {reset && (
          <p
            className="text-sm text-green-600 dark:text-green-400"
            role="status"
          >
            {t("auth.resetDone")}
          </p>
        )}
        {deleted && (
          <p
            className="text-sm text-green-600 dark:text-green-400"
            role="status"
          >
            {t("auth.accountDeleted")}
          </p>
        )}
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
            autoComplete="current-password"
            required
          />
        </div>
        <p className="text-right text-sm">
          <Link
            href="/forgot-password"
            className="font-medium text-primary underline underline-offset-4"
          >
            {t("auth.forgotLink")}
          </Link>
        </p>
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
          {pending ? t("auth.loggingIn") : t("auth.login")}
        </Button>
        <p className="text-center text-sm">
          {t("auth.noAccount")}{" "}
          <Link
            href={registerHref}
            className="font-medium text-primary underline underline-offset-4"
          >
            {t("auth.createAccount")}
          </Link>
        </p>
      </form>
    </AuthFormShell>
  );
}
