"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  copySharedPresetAction,
  dismissSharedPresetAction,
} from "@/app/(app)/setups/actions";
import { SetupArt, specLine } from "@/components/setups/setup-art";
import { LOCALE_TAGS } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import type { PresetSummary } from "@/lib/simulator/preset";

export type ReceivedItem = {
  id: string; // identifiant du setup d'origine
  name: string;
  ownerName: string;
  summary: PresetSummary | null;
  gear: string | null;
};

// Un setup que quelqu'un a partagé avec moi : je peux l'ouvrir, en garder une
// copie, ou le retirer de ma liste. Je ne peux pas modifier l'original.
export function ReceivedCard({ item }: { item: ReceivedItem }) {
  const t = useT();
  const tag = LOCALE_TAGS[useLocale()];
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ error?: string; success?: string }>();
  const number = (value: number) =>
    value.toLocaleString(tag, { maximumFractionDigits: 1 });

  function run(action: () => Promise<{ error?: string; success?: string }>) {
    startTransition(async () => {
      setMessage(await action());
    });
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border">
      <SetupArt
        sceneId={item.summary?.sceneId ?? null}
        idPrefix={`received-${item.id}`}
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <h3 className="truncate text-base font-semibold" title={item.name}>
            {item.name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("setups.received.from", { name: item.ownerName || "?" })}
          </p>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {item.summary ? specLine(item.summary, number) : t("setups.tile.invalidState")}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {item.gear ?? t("setups.tile.generalMode")}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <Link
            href={`/?shared=${encodeURIComponent(item.id)}`}
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("setups.received.open")}
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => copySharedPresetAction(item.id))}
            className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            {t("setups.received.copy")}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => dismissSharedPresetAction(item.id))}
            className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            {t("setups.received.dismiss")}
          </button>
        </div>

        {message?.error && (
          <p role="alert" className="text-xs text-destructive">
            {message.error}
          </p>
        )}
        {message?.success && (
          <p role="status" className="text-xs text-green-700 dark:text-green-400">
            {message.success}
          </p>
        )}
      </div>
    </li>
  );
}
