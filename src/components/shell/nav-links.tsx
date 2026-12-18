"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon, type AppIconName } from "@/components/icons";

export type NavItem = { href: string; icon: AppIconName; label: string };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

// Barre latérale (écran large) ou barre du bas (mobile) : mêmes liens, deux
// dispositions. Une icône et son nom, toujours visibles ; l'élément actif est
// marqué par un trait sur le bord de l'écran, sans décor : mat et sobre.
export function NavLinks({
  items,
  orientation,
}: {
  items: NavItem[];
  orientation: "rail" | "bar";
}) {
  const pathname = usePathname();

  return (
    <ul
      className={
        orientation === "rail"
          ? "flex flex-col items-center gap-1"
          : "grid h-[3.75rem] flex-1 grid-flow-col auto-cols-fr"
      }
    >
      {items.map(({ href, icon, label }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href} className={orientation === "bar" ? "flex" : undefined}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={
                orientation === "rail"
                  ? `relative flex w-[4.5rem] flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center text-[0.68rem] font-medium leading-tight outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring ${active ? "text-sidebar-foreground" : "text-sidebar-foreground/70 hover:text-sidebar-foreground"}`
                  : `relative flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden px-1 py-1.5 text-center text-[0.68rem] font-medium leading-tight outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sidebar-ring ${active ? "text-sidebar-foreground" : "text-sidebar-foreground/70"}`
              }
            >
              {/* Le trait de l'élément actif : à gauche sur la barre latérale
                  (collé au bord de l'écran), en haut sur la barre du bas. */}
              {active && (
                <span
                  aria-hidden="true"
                  className={
                    orientation === "rail"
                      ? "absolute -left-[0.5rem] top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-r-full bg-sidebar-primary"
                      : "absolute left-1/2 top-0 h-[3px] w-8 -translate-x-1/2 rounded-b-full bg-sidebar-primary"
                  }
                />
              )}
              <AppIcon name={icon} size={22} />
              <span className="max-w-full break-words hyphens-auto">{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
