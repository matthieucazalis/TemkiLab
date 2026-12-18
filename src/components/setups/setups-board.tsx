"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppIcon } from "@/components/icons";
import { PresetCard, type MineItem } from "@/components/setups/preset-card";
import { ReceivedCard, type ReceivedItem } from "@/components/setups/received-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/i18n/client";

type Tab = "mine" | "received";

// La page « Mes setups » : deux onglets (les miens, ceux partagés avec moi),
// une recherche par nom et un filtre « Favoris ». Les setups viennent du
// serveur ; ici on ne fait que trier et afficher.
export function SetupsBoard({
  mine,
  received,
}: {
  mine: MineItem[];
  received: ReceivedItem[];
}) {
  const t = useT();
  const [tab, setTab] = useState<Tab>("mine");
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const shown = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return mine.filter(
      (preset) =>
        (!favoritesOnly || preset.isFavorite) &&
        preset.name.toLocaleLowerCase().includes(needle),
    );
  }, [mine, query, favoritesOnly]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "mine", label: t("setups.tabs.mine") },
    {
      id: "received",
      label:
        received.length > 0
          ? `${t("setups.tabs.received")} (${received.length})`
          : t("setups.tabs.received"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t("setups.title")}
          className="inline-flex rounded-full bg-muted p-1"
        >
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`h-9 rounded-full px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 ${
                tab === id
                  ? "bg-background text-foreground ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <AppIcon name="add" size={18} />
          {t("setups.newTile")}
        </Link>
      </div>

      {tab === "mine" ? (
        <section id="panel-mine" role="tabpanel" aria-labelledby="tab-mine" className="space-y-6">
          {mine.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-full max-w-xs">
                <Label htmlFor="setups-search" className="sr-only">
                  {t("setups.search.placeholder")}
                </Label>
                <Input
                  id="setups-search"
                  type="search"
                  value={query}
                  placeholder={t("setups.search.placeholder")}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly((value) => !value)}
                className={`h-9 rounded-full px-4 text-sm font-medium outline-none ring-1 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  favoritesOnly
                    ? "bg-foreground text-background ring-foreground"
                    : "text-muted-foreground ring-border hover:text-foreground"
                }`}
              >
                ★ {t("setups.search.favorites")}
              </button>
            </div>
          )}

          {mine.length === 0 ? (
            <div className="space-y-1 py-6">
              <h2 className="text-lg font-semibold">{t("setups.emptyTitle")}</h2>
              <p className="max-w-prose text-sm text-muted-foreground">
                {t("setups.emptyText")}
              </p>
            </div>
          ) : shown.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">{t("setups.noResults")}</p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((preset) => (
                <PresetCard key={preset.id} preset={preset} />
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section id="panel-received" role="tabpanel" aria-labelledby="tab-received">
          {received.length === 0 ? (
            <div className="space-y-1 py-6">
              <h2 className="text-lg font-semibold">{t("setups.received.emptyTitle")}</h2>
              <p className="max-w-prose text-sm text-muted-foreground">
                {t("setups.received.emptyText")}
              </p>
            </div>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {received.map((item) => (
                <ReceivedCard key={item.id} item={item} />
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
