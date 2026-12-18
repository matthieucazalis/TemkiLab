"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import {
  deletePresetAction,
  renamePresetAction,
  revokeShareAction,
  sharePresetAction,
  togglePresetFavoriteAction,
} from "@/app/(app)/setups/actions";
import { SetupArt, specLine } from "@/components/setups/setup-art";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOCALE_TAGS } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import type { PresetSummary } from "@/lib/simulator/preset";

export type MineItem = {
  id: string;
  name: string;
  isFavorite: boolean;
  summary: PresetSummary | null; // null : réglages illisibles
  gear: string | null; // « Sony FE 85mm · Reflex APS-C », null en mode Général
  recipients: { id: string; label: string }[]; // comptes avec qui il est partagé
};

const LINK_BUTTON =
  "inline-flex h-9 items-center rounded-full px-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60";

// Un de MES setups : vignette, réglages, et les actions. Le panneau de partage
// s'ouvre dans la carte (pas de fenêtre à part : le focus reste là où il est).
export function PresetCard({ preset }: { preset: MineItem }) {
  const t = useT();
  const tag = LOCALE_TAGS[useLocale()];
  const [pending, startTransition] = useTransition();
  const [renaming, setRenaming] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string>();
  const [renameState, renameAction, renamePending] = useActionState(
    async (
      prev: Awaited<ReturnType<typeof renamePresetAction>> | undefined,
      formData: FormData,
    ) => {
      const result = await renamePresetAction(prev, formData);
      if (result.success) setRenaming(false);
      return result;
    },
    undefined,
  );
  const [shareState, shareAction, sharePending] = useActionState(
    sharePresetAction,
    undefined,
  );

  const { summary } = preset;
  const number = (value: number) =>
    value.toLocaleString(tag, { maximumFractionDigits: 1 });

  function run(action: () => Promise<{ error?: string }>) {
    startTransition(async () => {
      setError((await action()).error);
    });
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border">
      <SetupArt sceneId={summary?.sceneId ?? null} idPrefix={`mine-${preset.id}`}>
        <div className="absolute right-2 top-2 flex gap-1.5">
          {preset.isFavorite && (
            <span
              className="rounded-md bg-black/55 px-1.5 py-0.5 text-[0.7rem] text-white"
              aria-label={t("setups.tile.favorite")}
            >
              ★
            </span>
          )}
          {preset.recipients.length > 0 && (
            <span className="rounded-md bg-black/55 px-1.5 py-0.5 text-[0.7rem] font-medium text-white">
              {t("setups.share.badge", { count: preset.recipients.length })}
            </span>
          )}
        </div>
      </SetupArt>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          {renaming ? (
            <form action={renameAction} className="flex gap-2">
              <input type="hidden" name="id" value={preset.id} />
              <Input
                name="name"
                defaultValue={preset.name}
                maxLength={60}
                aria-label={t("setups.tile.nameLabel")}
              />
              <Button type="submit" size="sm" disabled={renamePending}>
                {t("common.save")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setRenaming(false)}
              >
                {t("common.cancel")}
              </Button>
            </form>
          ) : (
            <h3 className="truncate text-base font-semibold" title={preset.name}>
              {preset.name}
            </h3>
          )}
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {summary ? specLine(summary, number) : t("setups.tile.invalidState")}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {preset.gear ?? t("setups.tile.generalMode")}
          </p>
        </div>

        <div className="mt-auto space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/?preset=${encodeURIComponent(preset.id)}`}
              className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {t("setups.tile.open")}
            </Link>
            <button
              type="button"
              aria-pressed={preset.isFavorite}
              aria-label={t(
                preset.isFavorite ? "setups.tile.unfavorite" : "setups.tile.favorite",
              )}
              title={t(
                preset.isFavorite ? "setups.tile.unfavorite" : "setups.tile.favorite",
              )}
              disabled={pending}
              onClick={() =>
                run(() => togglePresetFavoriteAction(preset.id, !preset.isFavorite))
              }
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-base text-muted-foreground outline-none ring-1 ring-border transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
            >
              <span aria-hidden="true">{preset.isFavorite ? "★" : "☆"}</span>
            </button>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-2">
            <button
              type="button"
              aria-expanded={sharing}
              onClick={() => setSharing((open) => !open)}
              className={LINK_BUTTON}
            >
              {t("setups.share.open")}
            </button>
            <button
              type="button"
              onClick={() => setRenaming((value) => !value)}
              className={LINK_BUTTON}
            >
              {t("setups.tile.rename")}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (!confirmingDelete) return setConfirmingDelete(true);
                run(() => deletePresetAction(preset.id));
              }}
              onBlur={() => setConfirmingDelete(false)}
              className={LINK_BUTTON}
            >
              {t(confirmingDelete ? "setups.tile.confirmDelete" : "setups.tile.delete")}
            </button>
          </div>
        </div>

        {sharing && (
          <div className="space-y-4 rounded-xl bg-muted/70 p-3.5">
            <form action={shareAction} className="space-y-2">
              <input type="hidden" name="presetId" value={preset.id} />
              <Label htmlFor={`share-${preset.id}`} className="text-xs">
                {t("setups.share.emailLabel")}
              </Label>
              <div className="flex gap-2">
                <Input
                  id={`share-${preset.id}`}
                  name="email"
                  type="email"
                  required
                  autoComplete="off"
                />
                <Button type="submit" size="sm" disabled={sharePending}>
                  {t("setups.share.submit")}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("setups.share.hint")}
              </p>
              {shareState?.error && (
                <p role="alert" className="text-xs text-destructive">
                  {shareState.error}
                </p>
              )}
              {shareState?.success && (
                <p role="status" className="text-xs text-green-700 dark:text-green-400">
                  {shareState.success}
                </p>
              )}
            </form>

            <div className="space-y-1.5">
              <p className="text-xs font-medium">{t("setups.share.sharedWith")}</p>
              {preset.recipients.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {t("setups.share.none")}
                </p>
              ) : (
                <ul className="space-y-1">
                  {preset.recipients.map((recipient) => (
                    <li
                      key={recipient.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate">{recipient.label}</span>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() =>
                          run(() => revokeShareAction(preset.id, recipient.id))
                        }
                        className="shrink-0 font-medium underline underline-offset-4 outline-none hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        {t("setups.share.revoke")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {(error || renameState?.error) && (
          <p role="alert" className="text-xs text-destructive">
            {error ?? renameState?.error}
          </p>
        )}
      </div>
    </li>
  );
}
