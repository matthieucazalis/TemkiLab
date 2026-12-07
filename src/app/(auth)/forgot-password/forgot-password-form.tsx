"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "../actions";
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

export function ForgotPasswordForm() {
  const t = useT();
  const [state, action, pending] = useActionState(
    forgotPasswordAction,
    undefined,
  );

  return (
    <>
      <AuthIntro
        title={t("auth.forgotTitle")}
        subtitle={state?.sent ? undefined : t("auth.forgotHelp")}
      />
      {state?.sent ? (
        <div className={authStack}>
          <AuthNote tone="success">{t("auth.forgotSent")}</AuthNote>
          <p className="text-sm">
            <Link href="/login" className={authLink}>
              {t("auth.backToLogin")}
            </Link>
          </p>
        </div>
      ) : (
        <form action={action} className={authStack}>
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

          {state?.error && <AuthNote tone="error">{state.error}</AuthNote>}

          <Button type="submit" className={authButton} disabled={pending}>
            {pending ? t("auth.forgotSending") : t("auth.forgotSubmit")}
          </Button>

          <p className="pt-1 text-center text-sm">
            <Link href="/login" className={authLink}>
              {t("auth.backToLogin")}
            </Link>
          </p>
        </form>
      )}
    </>
  );
}
