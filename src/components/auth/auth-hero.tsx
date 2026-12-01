"use client";

import { usePathname } from "next/navigation";
import { ThemedPhoto } from "@/components/auth/themed-photo";
import { useT } from "@/i18n/client";

// Panneau photo à droite (écrans larges). Le texte change entre la page de
// connexion et celle d'inscription ; titre en Outward, sous-texte en Geist.
export function AuthHero() {
  const t = useT();
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/register");

  return (
    <aside className="hidden p-4 pl-0 lg:block">
      <div className="relative h-full overflow-hidden rounded-3xl bg-stage">
        <ThemedPhoto />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b1624]/85 via-[#0b1624]/30 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-8 text-[#f5f6f0] xl:p-12">
          <h2 className="font-display text-4xl leading-tight xl:text-5xl">
            {t(isRegister ? "auth.heroRegisterTitle" : "auth.heroLoginTitle")}
          </h2>
          <p className="max-w-md text-sm text-[#f5f6f0]/85 xl:text-base">
            {t(isRegister ? "auth.heroRegisterText" : "auth.heroLoginText")}
          </p>
        </div>
      </div>
    </aside>
  );
}
