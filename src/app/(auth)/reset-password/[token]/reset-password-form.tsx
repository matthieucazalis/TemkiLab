"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "../../actions";
import {
  AuthIntro,
  AuthNote,
  authButton,
  authStack,
  authInput,
  authLabel,
} from "@/components/auth/auth-parts";
import { Button } from "@/components/ui/button";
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
    <>
      <AuthIntro title={t("auth.resetTitle")} />
      <form action={action} className={authStack}>
        <div className="space-y-2">
          <Label htmlFor="password" className={authLabel}>
            {t("auth.resetNewPassword")}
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
        <div className="space-y-2">
          <Label htmlFor="confirm" className={authLabel}>
            {t("auth.resetConfirm")}
          </Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            className={authInput}
          />
        </div>

        {state?.error && <AuthNote tone="error">{state.error}</AuthNote>}

        <Button type="submit" className={authButton} disabled={pending}>
          {pending ? t("auth.resetSaving") : t("auth.resetSubmit")}
        </Button>
      </form>
    </>
  );
}
