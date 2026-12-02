import Link from "next/link";
import {
  AuthIntro,
  AuthNote,
  authLink,
  authStack,
} from "@/components/auth/auth-parts";
import { getT } from "@/i18n/server";
import { isResetTokenValid } from "@/services/password-reset.service";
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
    <>
      <AuthIntro title={t("auth.resetTitle")} />
      <div className={authStack}>
        <AuthNote tone="error">{t("auth.resetInvalid")}</AuthNote>
        <p className="text-sm">
          <Link href="/forgot-password" className={authLink}>
            {t("auth.resetRequestNew")}
          </Link>
        </p>
      </div>
    </>
  );
}
