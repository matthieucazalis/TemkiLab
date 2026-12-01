import Link from "next/link";
import { ThemedPhoto } from "@/components/auth/themed-photo";
import { AppIcon, type AppIconName } from "@/components/icons";
import { PreferencesBar } from "@/components/preferences-bar";
import { SiteFooter } from "@/components/shell/site-footer";
import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/i18n/server";

// Page vitrine : affichée aux visiteurs non connectés sur « / ».
export async function LandingPage() {
  const t = await getT();

  const features: { icon: AppIconName; title: string; text: string }[] = [
    { icon: "grid", title: t("landing.f1Title"), text: t("landing.f1Text") },
    {
      icon: "simulator",
      title: t("landing.f2Title"),
      text: t("landing.f2Text"),
    },
    {
      icon: "settings",
      title: t("landing.f3Title"),
      text: t("landing.f3Text"),
    },
    { icon: "setups", title: t("landing.f4Title"), text: t("landing.f4Text") },
  ];

  const cta = (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/register"
        className={buttonVariants({
          size: "lg",
          className: "h-11 rounded-xl px-6",
        })}
      >
        {t("landing.ctaRegister")}
      </Link>
      <Link
        href="/login"
        className={buttonVariants({
          size: "lg",
          variant: "outline",
          className: "h-11 rounded-xl px-6",
        })}
      >
        {t("landing.ctaLogin")}
      </Link>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <span className="flex items-center gap-2 font-semibold">
          <span style={{ color: "var(--coat-a)" }}>
            <AppIcon name="logo" size={26} />
          </span>
          {t("common.appName")}
        </span>
        <PreferencesBar />
      </header>

      <main id="main-content" className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-6 sm:px-8 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-2 lg:gap-14">
          <div className="space-y-6">
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">
              {t("landing.tagline")}
            </h1>
            <p className="max-w-lg text-muted-foreground sm:text-lg">
              {t("landing.intro")}
            </p>
            {cta}
          </div>

          <div
            aria-hidden="true"
            className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-stage sm:aspect-[5/4] lg:aspect-[4/5]"
          >
            <ThemedPhoto sizes="(min-width: 1024px) 40vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1624]/55 via-transparent to-transparent" />
            <ul className="absolute bottom-5 left-5 flex items-center divide-x divide-white/30 rounded-full bg-[#0b1624]/55 px-4 py-2 font-mono text-xs tabular-nums text-[#f5f6f0] backdrop-blur">
              <li className="pr-3">50 mm</li>
              <li className="px-3">f/2.8</li>
              <li className="pl-3">1/125</li>
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-8 px-5 py-14 sm:px-8">
          <h2 className="text-2xl font-semibold">
            {t("landing.featuresTitle")}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon, title, text }) => (
              <li key={title} className="space-y-3 rounded-3xl bg-card p-6">
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-2xl bg-accent"
                  style={{ color: "var(--coat-a)" }}
                >
                  <AppIcon name={icon} size={22} />
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          <div className="space-y-4 rounded-3xl bg-secondary p-8 sm:p-12">
            <h2 className="font-display text-3xl sm:text-4xl">
              {t("landing.finalTitle")}
            </h2>
            <p className="text-muted-foreground">{t("landing.finalText")}</p>
            {cta}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
