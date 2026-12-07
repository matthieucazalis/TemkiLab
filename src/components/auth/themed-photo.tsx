import Image from "next/image";

// Une photo par thème : le ciel clair aux arbres en thème clair, le crépuscule
// bleu en thème sombre. La page reste ainsi cohérente : photo lumineuse sur
// fond crème, photo sombre sur fond nuit.
// Pour les remplacer, change les deux fichiers de public/auth/ (même nom).
const LIGHT_PHOTO = "/auth/login.webp"; // arbres à contre-jour
const DARK_PHOTO = "/auth/register.webp"; // poteau à l'heure bleue

// Les pages ne montrent pas le même morceau de la photo : la connexion garde
// le grand arbre et le poteau, l'inscription le ciel dégagé et les fils.
// Format « position horizontale verticale » (CSS object-position).
const CROPS = {
  login: { light: "100% 50%", dark: "19% 50%" },
  register: { light: "0% 50%", dark: "100% 50%" },
  landing: { light: "100% 50%", dark: "19% 50%" },
} as const;

export type PhotoCrop = keyof typeof CROPS;

// Les photos sont décoratives (alt vide) : le texte à côté porte le sens.
// `unoptimized` : les fichiers sont déjà au bon format (WebP), pas besoin de
// l'optimiseur de Next. `dark:hidden` / `dark:block` : seule la photo du thème
// actif est affichée, et le navigateur ne charge pas l'autre.
export function ThemedPhoto({
  crop,
  sizes = "50vw",
}: {
  crop: PhotoCrop;
  sizes?: string;
}) {
  const position = CROPS[crop];
  return (
    <>
      <Image
        src={LIGHT_PHOTO}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        className="object-cover dark:hidden"
        style={{ objectPosition: position.light }}
      />
      <Image
        src={DARK_PHOTO}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        className="hidden object-cover dark:block"
        style={{ objectPosition: position.dark }}
      />
    </>
  );
}
