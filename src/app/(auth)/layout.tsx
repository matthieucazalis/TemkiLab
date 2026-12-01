import Link from "next/link";
import { AuthHero } from "@/components/auth/auth-hero";
import { AppIcon } from "@/components/icons";
import { PreferencesBar } from "@/components/preferences-bar";
import { SiteFooter } from "@/components/shell/site-footer";
import { getT } from "@/i18n/server";

// Pages de connexion : la page est figée à la hauteur de l'écran (pas de
// défilement). À gauche le formulaire, à droite la photo (écrans larges).
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();

  return (
    <div className="h-dvh overflow-hidden bg-background lg:grid lg:grid-cols-2">
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span style={{ color: "var(--coat-a)" }}>
              <AppIcon name="logo" size={26} />
            </span>
            {t("common.appName")}
          </Link>
          <PreferencesBar />
        </header>
        <div className="flex min-h-0 flex-1 overflow-y-auto px-6 sm:px-10">
          {children}
        </div>
        <SiteFooter compact />
      </div>
      <AuthHero />
    </div>
  );
}
