import Link from "next/link";
import { getT } from "@/i18n/server";
import { isResetTokenValid } from "@/services/password-reset.service";
import { AuthFormShell } from "@/components/auth/auth-form-shell";
import { ResetPasswordForm } from "./reset-password-form";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("auth.resetTitle") };
}

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [t, valid] = await Promise.all([getT(), isResetTokenValid(token)]);

  if (valid) return <ResetPasswordForm token={token} />;

  return (
    <AuthFormShell title={t("auth.resetTitle")}>
      <p className="text-sm text-red-600 dark:text-red-400" role="alert">
        {t("auth.resetInvalid")}
      </p>
      <Link
        href="/forgot-password"
        className="text-sm font-medium text-primary underline underline-offset-4"
      >
        {t("auth.resetRequestNew")}
      </Link>
    </AuthFormShell>
  );
}
