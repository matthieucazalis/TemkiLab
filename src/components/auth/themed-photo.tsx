import Image from "next/image";

// photo selon le thème
const LIGHT_PHOTO = "/auth/login.webp"; // arbres à contre-jour
const DARK_PHOTO = "/auth/register.webp"; // poteau à l'heure bleue

const CROPS = {
  login: { light: "100% 50%", dark: "19% 50%" },
  register: { light: "0% 50%", dark: "100% 50%" },
  landing: { light: "100% 50%", dark: "19% 50%" },
} as const;

export type PhotoCrop = keyof typeof CROPS;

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
