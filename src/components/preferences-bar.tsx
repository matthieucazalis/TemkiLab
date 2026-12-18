"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { updatePreferencesAction } from "@/i18n/actions";
import { useLocale, useT, useTheme } from "@/i18n/client";
import { LOCALES, LOCALE_NAMES, type Locale, type Theme } from "@/i18n/config";
import { AppIcon } from "@/components/icons";
import { applyTheme } from "@/components/theme-sync";

// raccourcis langue et thème
export function PreferencesBar() {
  const router = useRouter();
  const theme = useTheme();
  const locale = useLocale();
  const t = useT();
  const [pending, startTransition] = useTransition();

  const save = (input: { locale?: Locale; theme?: Theme }) =>
    startTransition(async () => {
      await updatePreferencesAction(input);
      router.refresh();
    });

  // thème système lu côté navigateur
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    if (theme !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [theme]);
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  const nextTheme: Theme = isDark ? "light" : "dark";

  return (
    <div className="flex items-center gap-2" aria-busy={pending}>
      <label className="sr-only" htmlFor="quick-locale">
        {t("common.language")}
      </label>
      <select
        id="quick-locale"
        value={locale}
        disabled={pending}
        onChange={(e) => save({ locale: e.target.value as Locale })}
        className="h-9 rounded-full border bg-background/60 px-3 text-sm"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          applyTheme(nextTheme);
          save({ theme: nextTheme });
        }}
        aria-label={`${t("common.theme")} : ${t(nextTheme === "dark" ? "settings.themeDark" : "settings.themeLight")}`}
        title={t(
          nextTheme === "dark" ? "settings.themeDark" : "settings.themeLight",
        )}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background/60 text-foreground"
      >
        {/* l'icône montre le thème actuel */}
        <AppIcon name={isDark ? "moon" : "sun"} size={18} />
      </button>
    </div>
  );
}
