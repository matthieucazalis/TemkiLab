import { LandingPage } from "@/components/landing/landing-page";
import { AppShell } from "@/components/shell/app-shell";
import { SiteFooter } from "@/components/shell/site-footer";
import { SimulatorApp } from "@/components/simulator/simulator-app";
import { getT } from "@/i18n/server";
import { auth } from "@/lib/auth";
import { restoreSession } from "@/lib/simulator/preset";
import { requireUser } from "@/lib/session";
import { listCameraProfiles, listLenses } from "@/services/catalog.service";
import { getPreset, getSharedPreset } from "@/services/preset.service";

export async function generateMetadata() {
  const t = await getT();
  return { title: `${t("common.appName")} - ${t("landing.tagline")}` };
}

// accueil : vitrine ou simulateur selon la connexion
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string; shared?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) return <LandingPage />;

  const user = await requireUser();
  const { preset: presetId, shared: sharedId } = await searchParams;
  const [profiles, lenses, ownPreset, sharedPreset] = await Promise.all([
    listCameraProfiles(),
    listLenses(),
    // réouverture d'un de ses setups
    presetId ? getPreset(user.id, presetId) : null,
    // ouverture d'un setup partagé
    sharedId ? getSharedPreset(user.id, sharedId) : null,
  ]);
  const preset = ownPreset ?? sharedPreset;
  const initialSession = preset
    ? restoreSession(preset, { profiles, lenses })
    : undefined;

  return (
    <AppShell>
      <main id="main-content">
        <SimulatorApp
          // la clé remet le simulateur à zéro entre deux setups
          key={preset ? `${ownPreset ? "own" : "shared"}-${preset.id}` : "new"}
          profiles={profiles}
          lenses={lenses}
          initialSession={initialSession}
          sharedBy={ownPreset ? undefined : sharedPreset?.user.name}
          legalLinks={<SiteFooter />}
        />
      </main>
    </AppShell>
  );
}
