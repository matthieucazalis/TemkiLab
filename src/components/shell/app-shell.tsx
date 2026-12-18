import Link from "next/link";
import { AppIcon } from "@/components/icons";
import { NavLinks, type NavItem } from "@/components/shell/nav-links";
import { UserAvatar } from "@/components/user-avatar";
import { getT } from "@/i18n/server";
import { auth, signOut } from "@/lib/auth";
import { getUserById } from "@/services/user.service";

// Coque commune à toutes les pages : une barre latérale mate sur ordinateur,
// une barre en bas sur mobile. Pas d'ombre, pas de forme flottante : un aplat
// légèrement plus sombre que la page, séparé d'un simple filet.
// Le contenu de chaque page décide lui-même de sa hauteur (le simulateur
// occupe tout l'écran, les autres pages défilent).
export async function AppShell({ children }: { children: React.ReactNode }) {
  const [session, t] = await Promise.all([auth(), getT()]);
  const user = session?.user?.id ? await getUserById(session.user.id) : null;
  const name = user?.name ?? session?.user?.name ?? "";

  const items: NavItem[] = [
    { href: "/", icon: "simulator", label: t("nav.simulator") },
    { href: "/setups", icon: "setups", label: t("nav.setups") },
    { href: "/settings", icon: "settings", label: t("nav.settings") },
  ];
  const accountItem: NavItem = user
    ? { href: "/profile", icon: "profile", label: t("nav.profile") }
    : { href: "/login", icon: "login", label: t("nav.signIn") };

  return (
    <>
      <nav
        aria-label={t("nav.mainLabel")}
        className="fixed inset-y-0 left-0 z-40 hidden w-[5.5rem] flex-col items-center justify-between border-r border-sidebar-border bg-sidebar py-5 text-sidebar-foreground md:flex"
      >
        <div className="flex flex-col items-center gap-7">
          <Link
            href="/"
            title={t("common.appName")}
            aria-label={t("nav.home")}
            className="flex size-10 items-center justify-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <span style={{ color: "var(--coat-b)" }}>
              <AppIcon name="logo" size={28} />
            </span>
          </Link>
          <NavLinks items={items} orientation="rail" />
        </div>

        <div className="flex flex-col items-center gap-3">
          {user ? (
            <>
              <Link
                href="/profile"
                title={t("nav.profile")}
                aria-label={t("nav.profile")}
                className="rounded-full outline-none ring-offset-2 ring-offset-sidebar focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                <UserAvatar name={name} src={user.avatar} size={36} />
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <button
                  type="submit"
                  title={t("auth.logout")}
                  aria-label={t("auth.logout")}
                  className="flex size-9 items-center justify-center rounded-lg text-sidebar-foreground/70 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  <AppIcon name="logout" size={20} />
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              title={t("nav.signIn")}
              aria-label={t("nav.signIn")}
              className="flex size-11 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <AppIcon name="login" size={22} />
            </Link>
          )}
        </div>
      </nav>

      <nav
        aria-label={t("nav.mainLabel")}
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] text-sidebar-foreground md:hidden"
      >
        <NavLinks items={[...items, accountItem]} orientation="bar" />
      </nav>

      <div className="min-h-dvh pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-[5.5rem]">
        {children}
      </div>
    </>
  );
}
