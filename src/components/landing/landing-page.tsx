import Link from "next/link";
import { ThemedPhoto } from "@/components/auth/themed-photo";
import { AppIcon } from "@/components/icons";
import { PreferencesBar } from "@/components/preferences-bar";
import { SiteFooter } from "@/components/shell/site-footer";
import { getT } from "@/i18n/server";

// Page vitrine : affichée aux visiteurs non connectés sur « / ».
// Un seul grand message, une grande photo, quelques lignes : beaucoup d'air et
// des formes rondes. Les couleurs viennent des jetons --auth-* (crème, bleu du
// crépuscule), donc la page suit le thème sans rien de codé en dur.
//
// Les classes sont écrites en toutes lettres : Tailwind lit le code comme du
// texte et ne génère pas une classe assemblée avec ${…}.

const PRIMARY_BUTTON =
  "inline-flex h-12 items-center justify-center rounded-full bg-auth-accent px-7 text-base font-medium text-auth-accent-fg outline-none transition-colors hover:bg-auth-accent/90 focus-visible:ring-3 focus-visible:ring-auth-accent/40";
const TEXT_LINK =
  "text-base font-medium underline decoration-auth-field underline-offset-4 outline-none hover:decoration-current focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-accent";

export async function LandingPage() {
  const t = await getT();

  const steps = [
    { n: "01", title: t("landing.f1Title"), text: t("landing.f1Text") },
    { n: "02", title: t("landing.f2Title"), text: t("landing.f2Text") },
    { n: "03", title: t("landing.f3Title"), text: t("landing.f3Text") },
    { n: "04", title: t("landing.f4Title"), text: t("landing.f4Text") },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-auth-bg text-auth-fg">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <AppIcon name="logo" size={26} />
          {t("common.appName")}
        </span>
        <div className="flex items-center gap-3">
          <PreferencesBar />
          <Link
            href="/login"
            className="hidden h-10 items-center rounded-full border border-auth-field px-5 text-sm font-medium outline-none transition-colors hover:bg-auth-surface focus-visible:ring-3 focus-visible:ring-auth-accent/40 sm:inline-flex"
          >
            {t("landing.ctaLogin")}
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Accroche + photo */}
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-4 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-8">
          <div className="space-y-8">
            <h1 className="font-display text-[clamp(2.25rem,6vw,4.25rem)] font-black uppercase leading-[0.96] tracking-tight text-balance break-words">
              {t("landing.tagline")}
            </h1>
            <p className="max-w-md text-lg leading-relaxed text-auth-muted">
              {t("landing.intro")}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/register" className={PRIMARY_BUTTON}>
                {t("landing.ctaRegister")}
              </Link>
              <Link href="/login" className={TEXT_LINK}>
                {t("landing.ctaLogin")}
              </Link>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.5rem] bg-stage"
          >
            <ThemedPhoto crop="landing" sizes="(min-width: 1024px) 40vw, 100vw" />
            {/* Pastille propre : lisible sans voile sur la photo */}
            <ul className="absolute bottom-5 left-5 flex items-center divide-x divide-white/30 rounded-full bg-black/45 px-4 py-2 font-mono text-xs tabular-nums text-white backdrop-blur">
              <li className="pr-3">50 mm</li>
              <li className="px-3">f/2.8</li>
              <li className="pl-3">1/125</li>
            </ul>
          </div>
        </section>

        {/* Ce que fait TemkiLab : une liste numérotée, sans cartes */}
        <section
          aria-labelledby="features-title"
          className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24"
        >
          <h2
            id="features-title"
            className="max-w-md text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            {t("landing.featuresTitle")}
          </h2>
          <ol className="mt-12 divide-y divide-auth-line border-y border-auth-line">
            {steps.map(({ n, title, text }) => (
              <li
                key={n}
                className="grid gap-2 py-8 sm:grid-cols-[5rem_1fr_1.3fr] sm:items-baseline sm:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="font-display text-3xl font-black text-auth-muted sm:text-4xl"
                >
                  {n}
                </span>
                <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                <p className="leading-relaxed text-auth-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Dernier appel */}
        <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 lg:pb-24">
          <div className="rounded-[2.5rem] bg-auth-panel p-8 text-auth-panel-fg sm:p-14">
            <h2 className="max-w-xl font-display text-[clamp(1.9rem,4.6vw,3.5rem)] font-black uppercase leading-[0.98] tracking-tight text-balance break-words">
              {t("landing.finalTitle")}
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-auth-panel-fg/85">
              {t("landing.finalText")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/register"
                className="inline-flex h-12 items-center justify-center rounded-full bg-auth-panel-fg px-7 text-base font-medium text-auth-panel outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-auth-panel-fg/50"
              >
                {t("landing.ctaRegister")}
              </Link>
              <Link
                href="/login"
                className="text-base font-medium underline decoration-auth-panel-fg/50 underline-offset-4 outline-none hover:decoration-current focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-panel-fg"
              >
                {t("landing.ctaLogin")}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
