import type { Translator } from "@/i18n/translate";

// nom stocké quand un compte est anonymisé
export const DELETED_USER_NAME = "[deleted]";

export const displayName = (t: Translator, name: string) =>
  name === DELETED_USER_NAME ? t("common.unknownUser") : name;
