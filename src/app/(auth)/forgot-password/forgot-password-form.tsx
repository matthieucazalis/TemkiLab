"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "../actions";
import { Button } from "@/components/ui/button";
import { AuthFormShell } from "@/components/auth/auth-form-shell";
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
    <AuthFormShell title={t("auth.forgotTitle")}>
      {state?.sent ? (
        <div className="space-y-4">
          <p className="text-sm" role="status">
            {t("auth.forgotSent")}
          </p>
          <Link
            href="/login"
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            {t("auth.backToLogin")}
          </Link>
        </div>
      ) : (
        <form action={action} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t("auth.forgotHelp")}
          </p>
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
            {pending ? t("auth.forgotSending") : t("auth.forgotSubmit")}
          </Button>
          <p className="text-center text-sm">
            <Link
              href="/login"
              className="font-medium text-primary underline underline-offset-4"
            >
              {t("auth.backToLogin")}
            </Link>
          </p>
        </form>
      )}
    </AuthFormShell>
  );
}
