import Image from "next/image";

// Ta photo, en deux versions : le crépuscule bleu pour le thème clair, le ciel
// clair aux arbres pour le thème sombre. Pour la remplacer, change les deux fichiers dans
// public/images/ (auth-light.webp et auth-dark.webp).
// Les images sont décoratives (alt vide) : le texte porte le sens.
export function ThemedPhoto({ sizes = "50vw" }: { sizes?: string }) {
  return (
    <>
      <Image
        src="/images/auth-light.webp"
        alt=""
        fill
        sizes={sizes}
        className="object-cover object-[30%_50%] dark:hidden"
      />
      <Image
        src="/images/auth-dark.webp"
        alt=""
        fill
        sizes={sizes}
        className="hidden object-cover object-[70%_60%] dark:block"
      />
    </>
  );
}
