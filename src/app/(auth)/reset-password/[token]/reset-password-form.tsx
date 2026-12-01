"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "../../actions";
import { Button } from "@/components/ui/button";
import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/i18n/client";

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(
    resetPasswordAction.bind(null, token),
    undefined,
  );

  return (
    <AuthFormShell title={t("auth.resetTitle")}>
      <form action={action} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.resetNewPassword")}</Label>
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
        <div className="space-y-2">
          <Label htmlFor="confirm">{t("auth.resetConfirm")}</Label>
          <Input
            className="h-11 rounded-xl"
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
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
          {pending ? t("auth.resetSaving") : t("auth.resetSubmit")}
        </Button>
      </form>
    </AuthFormShell>
  );
}
