"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "../actions";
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

export function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(registerAction, undefined);
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";

  return (
    <>
      <AuthIntro
        title={t("auth.registerTitle")}
        subtitle={t("auth.registerSubtitle")}
      />
      <form action={action} className={authStack}>
        {callbackUrl && (
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
        )}

        <div className="space-y-2">
          <Label htmlFor="name" className={authLabel}>
            {t("auth.name")}
          </Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className={authInput}
          />
        </div>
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
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            className={authInput}
          />
          <p className="text-sm text-auth-muted">{t("auth.passwordHint")}</p>
        </div>

        {state?.error && <AuthNote tone="error">{state.error}</AuthNote>}

        <Button type="submit" className={authButton} disabled={pending}>
          {pending ? t("auth.registering") : t("auth.register")}
        </Button>

        <p className="pt-1 text-center text-sm text-auth-muted">
          {t("auth.hasAccount")}{" "}
          <Link href={loginHref} className={authLink}>
            {t("auth.login")}
          </Link>
        </p>
      </form>
    </>
  );
}
