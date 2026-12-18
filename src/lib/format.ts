// fuseau de Paris, quel que soit celui du serveur
import { DEFAULT_LOCALE, LOCALE_TAGS, type Locale } from "@/i18n/config";

export const APP_TIME_ZONE = "Europe/Paris";

export function formatDateTime(date: Date, locale: Locale = DEFAULT_LOCALE) {
  return date.toLocaleString(LOCALE_TAGS[locale], { timeZone: APP_TIME_ZONE });
}

export function formatDate(date: Date, locale: Locale = DEFAULT_LOCALE) {
  return date.toLocaleDateString(LOCALE_TAGS[locale], {
    timeZone: APP_TIME_ZONE,
  });
}

// échéance : date sans heure, affichée en UTC
export function formatDueDate(date: Date, locale: Locale = DEFAULT_LOCALE) {
  return date.toLocaleDateString(LOCALE_TAGS[locale], { timeZone: "UTC" });
}

// décalage du fuseau par rapport à UTC
function zoneOffsetMs(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

// minuit à Paris du jour donné
export function startOfDayInAppZone(
  value: string | undefined,
  plusDays = 0,
  timeZone: string = APP_TIME_ZONE,
) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  const utcMidnight = new Date(Date.UTC(y, m - 1, d + plusDays));
  if (
    Number.isNaN(utcMidnight.getTime()) ||
    (plusDays === 0 && utcMidnight.getUTCDate() !== d) // ex. 2026-02-31
  )
    return undefined;
  return new Date(utcMidnight.getTime() - zoneOffsetMs(utcMidnight, timeZone));
}
