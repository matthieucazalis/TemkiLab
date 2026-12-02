import Link from "next/link";
import { AuthArt } from "@/components/auth/auth-art";
import { AppIcon } from "@/components/icons";
import { PreferencesBar } from "@/components/preferences-bar";
import { getT } from "@/i18n/server";

// Pages d'authentification : à gauche le formulaire, à droite une photo.
// La page est figée à la hauteur de la fenêtre : rien ne défile, sauf la
// colonne du formulaire si la fenêtre est vraiment trop basse. Sur mobile, la
// photo disparaît et seul le formulaire reste.
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();

  return (
    <div className="grid h-dvh overflow-hidden bg-auth-bg text-auth-fg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <div className="flex min-h-0 flex-col">
        <header className="flex items-center justify-between gap-4 px-6 pt-5 sm:px-10 lg:px-14">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-auth-accent"
          >
            <AppIcon name="logo" size={24} />
            {t("common.appName")}
          </Link>
          <PreferencesBar />
        </header>

        {/* m-auto : centré quand il y a de la place, défilant sans rien couper sinon */}
        <main
          id="main-content"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 sm:px-10 lg:px-14"
        >
          <div className="m-auto w-full max-w-md py-8">{children}</div>
        </main>

        <footer className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-6 pb-5 pt-2 text-xs text-auth-muted">
          <Link href="/legal/privacy" className="underline underline-offset-4">
            {t("legal.footerPrivacy")}
          </Link>
          <Link href="/legal/notice" className="underline underline-offset-4">
            {t("legal.footerNotice")}
          </Link>
        </footer>
      </div>

      <AuthArt />
    </div>
  );
}
