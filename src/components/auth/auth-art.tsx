"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useT } from "@/i18n/client";

const ART = {
  login: {
    src: "/auth/login.webp",
    position: "100% 50%", // garde le grand arbre à droite et les masses sombres du bas
    scrim:
      "linear-gradient(to top, rgb(6 8 5 / 0.8) 0%, rgb(6 8 5 / 0.62) 30%, rgb(6 8 5 / 0.42) 40%, rgb(6 8 5 / 0.22) 50%, rgb(6 8 5 / 0.08) 58%, rgb(6 8 5 / 0) 66%)",
    headline: "auth.art.loginHeadline",
    text: "auth.art.loginText",
  },
  register: {
    src: "/auth/register.webp",
    position: "19% 50%", // garde le poteau dans le panneau
    scrim:
      "linear-gradient(to top, rgb(6 8 5 / 0.5) 0%, rgb(6 8 5 / 0.34) 30%, rgb(6 8 5 / 0.2) 40%, rgb(6 8 5 / 0.08) 50%, rgb(6 8 5 / 0) 60%)",
    headline: "auth.art.registerHeadline",
    text: "auth.art.registerText",
  },
} as const;

export function AuthArt() {
  const t = useT();
  const pathname = usePathname();
  const art = ART[pathname.startsWith("/register") ? "register" : "login"];

  return (
    <div className="relative m-3 hidden overflow-hidden rounded-3xl bg-stage lg:block">
      {/* alt vide : la photo est décorative, le texte porte le message */}
      <Image
        key={art.src}
        src={art.src}
        alt=""
        fill
        unoptimized
        sizes="50vw"
        className="object-cover"
        style={{ objectPosition: art.position }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: art.scrim }}
      />
      <div className="absolute inset-x-0 bottom-0 p-8 xl:p-12">
        <p className="max-w-[16ch] font-display text-[clamp(2.25rem,4.6vw,4.5rem)] font-black uppercase leading-[0.95] tracking-tight text-auth-art-fg text-balance">
          {t(art.headline)}
        </p>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-auth-art-fg/90">
          {t(art.text)}
        </p>
      </div>
    </div>
  );
}
