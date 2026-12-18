import { PageShell } from "@/components/shell/page-shell";
import { SetupsBoard } from "@/components/setups/setups-board";
import { getT } from "@/i18n/server";
import { summarizePreset } from "@/lib/simulator/preset";
import { requireUser } from "@/lib/session";
import { listPresets, listReceivedPresets } from "@/services/preset.service";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("setups.title") };
}

// « Brand modèle · Boîtier », ou null quand aucun matériel n'est choisi.
function gearLabel(
  lens: { brand: string; model: string } | null,
  profile: { name: string } | null,
) {
  return (
    [lens && `${lens.brand} ${lens.model}`, profile?.name]
      .filter(Boolean)
      .join(" · ") || null
  );
}

// Mes setups et ceux que d'autres comptes ont partagés avec moi.
export default async function SetupsPage() {
  const user = await requireUser();
  const [t, presets, received] = await Promise.all([
    getT(),
    listPresets(user.id),
    listReceivedPresets(user.id),
  ]);

  const mine = presets.map((preset) => ({
    id: preset.id,
    name: preset.name,
    isFavorite: preset.isFavorite,
    summary: summarizePreset(preset.state),
    gear: gearLabel(preset.lens, preset.cameraProfile),
    recipients: preset.shares.map((share) => ({
      id: share.id,
      label: share.recipient.name
        ? `${share.recipient.name} (${share.recipient.email})`
        : share.recipient.email,
    })),
  }));

  const incoming = received.map(({ preset }) => ({
    id: preset.id,
    name: preset.name,
    ownerName: preset.user.name ?? "",
    summary: summarizePreset(preset.state),
    gear: gearLabel(preset.lens, preset.cameraProfile),
  }));

  return (
    <PageShell
      wide
      title={t("setups.title")}
      intro={t("setups.intro")}
      aside={
        <p className="font-mono text-sm tabular-nums text-muted-foreground">
          {t("setups.count", { count: mine.length })}
        </p>
      }
    >
      <SetupsBoard mine={mine} received={incoming} />
    </PageShell>
  );
}
