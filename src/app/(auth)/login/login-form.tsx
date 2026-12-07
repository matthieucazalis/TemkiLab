"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "../actions";
import {
  AuthIntro,
  AuthNote,
  authButton,
  authStack,
  authInput,
  authLabel,
  authLink,
} from "@/components/auth/auth-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    <>
      <AuthIntro
        title={t("auth.loginTitle")}
        subtitle={t("auth.loginSubtitle")}
      />
      <form action={action} className={authStack}>
        {callbackUrl && (
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
        )}
        {registered && <AuthNote tone="success">{t("auth.registered")}</AuthNote>}
        {reset && <AuthNote tone="success">{t("auth.resetDone")}</AuthNote>}
        {deleted && (
          <AuthNote tone="success">{t("auth.accountDeleted")}</AuthNote>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className={authLabel}>
            {t("auth.email")}
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={authInput}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className={authLabel}>
            {t("auth.password")}
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={authInput}
          />
          <p className="text-right text-sm">
            <Link href="/forgot-password" className={authLink}>
              {t("auth.forgotLink")}
            </Link>
          </p>
        </div>

        {state?.error && <AuthNote tone="error">{state.error}</AuthNote>}

        <Button type="submit" className={authButton} disabled={pending}>
          {pending ? t("auth.loggingIn") : t("auth.login")}
        </Button>

        <p className="pt-1 text-center text-sm text-auth-muted">
          {t("auth.noAccount")}{" "}
          <Link href={registerHref} className={authLink}>
            {t("auth.createAccount")}
          </Link>
        </p>
      </form>
    </>
  );
}
