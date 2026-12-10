"use client";

import { usePathname } from "next/navigation";
import { ThemedPhoto } from "@/components/auth/themed-photo";
import { useT } from "@/i18n/client";

// Le panneau photo des pages d'authentification. La photo suit le thème (voir
// themed-photo.tsx) ; le voile dégradé garantit un texte lisible (contraste
// mesuré ≥ 5,7:1 au pire) et s'estompe par paliers pour ne pas marquer de bande.
// Il est réglé par photo : les arbres, très clairs, demandent un voile plus fort
// que le crépuscule.
const SCRIM_LIGHT_PHOTO =
  "linear-gradient(to top, rgb(6 8 5 / 0.8) 0%, rgb(6 8 5 / 0.62) 30%, rgb(6 8 5 / 0.42) 40%, rgb(6 8 5 / 0.22) 50%, rgb(6 8 5 / 0.08) 58%, rgb(6 8 5 / 0) 66%)";
const SCRIM_DARK_PHOTO =
  "linear-gradient(to top, rgb(6 8 5 / 0.5) 0%, rgb(6 8 5 / 0.34) 30%, rgb(6 8 5 / 0.2) 40%, rgb(6 8 5 / 0.08) 50%, rgb(6 8 5 / 0) 60%)";

const TEXTS = {
  login: { headline: "auth.art.loginHeadline", text: "auth.art.loginText" },
  register: {
    headline: "auth.art.registerHeadline",
    text: "auth.art.registerText",
  },
} as const;

export function AuthArt() {
  const t = useT();
  const pathname = usePathname();
  const page = pathname.startsWith("/register") ? "register" : "login";
  const texts = TEXTS[page];

  return (
    <div className="relative m-3 hidden overflow-hidden rounded-3xl bg-stage lg:block">
      <ThemedPhoto crop={page} />
      <div
        aria-hidden="true"
        className="absolute inset-0 dark:hidden"
        style={{ background: SCRIM_LIGHT_PHOTO }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden dark:block"
        style={{ background: SCRIM_DARK_PHOTO }}
      />
      <div className="absolute inset-x-0 bottom-0 p-8 xl:p-12">
        <p className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.75rem)] font-normal uppercase leading-[1.04] tracking-[0.02em] [word-spacing:0.15em] text-auth-art-fg text-balance">
          {t(texts.headline)}
        </p>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-auth-art-fg/90">
          {t(texts.text)}
        </p>
      </div>
    </div>
  );
}
