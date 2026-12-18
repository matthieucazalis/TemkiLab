import {
  Bookmark,
  Camera,
  Gallery,
  Gears,
  Globe,
  GlobeCross,
  Grid,
  Info,
  Lock,
  Login,
  Logout,
  Moon,
  Phone,
  Plus,
  Sun,
  User,
} from "@getpapillon/papicons";

// table unique des icônes du site
const ICONS = {
  logo: Camera,
  security: Lock,
  mobile: Phone,
  language: Globe,
  offline: GlobeCross,
  simulator: Gallery,
  setups: Bookmark,
  settings: Gears,
  profile: User,
  login: Login,
  logout: Logout,
  add: Plus,
  grid: Grid,
  info: Info,
  sun: Sun,
  moon: Moon,
} as const;

export type AppIconName = keyof typeof ICONS;

// icône qui suit la couleur du texte
export function AppIcon({
  name,
  size = 20,
}: {
  name: AppIconName;
  size?: number;
}) {
  const Icon = ICONS[name];
  return <Icon size={size} color="currentColor" />;
}

// étoile des favoris
export function StarIcon({
  filled = true,
  size = 14,
}: {
  filled?: boolean;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    >
      <path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z" />
    </svg>
  );
}
