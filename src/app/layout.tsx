import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { HapticsListener } from "@/components/haptics";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { SYSTEM_THEME_SCRIPT, ThemeSync } from "@/components/theme-sync";
import { I18nProvider } from "@/i18n/client";
import { getPreferences, getT } from "@/i18n/server";
import "./globals.css";
import { Anton_SC } from "next/font/google";

const antonSc = Anton_SC({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton-sc",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "TemkiLab", template: "%s - TemkiLab" },
    description: t("common.tagline"),
    applicationName: "TemkiLab",
    icons: {
      icon: [{ url: "/icons/192", sizes: "192x192", type: "image/png" }],
      apple: [{ url: "/icons/apple", sizes: "180x180", type: "image/png" }],
    },
    appleWebApp: {
      capable: true,
      title: "TemkiLab",
      statusBarStyle: "default",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3e6" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1c2c" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { locale, theme, haptics } = await getPreferences();
  const t = await getT();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${antonSc.variable}${theme === "dark" ? " dark" : ""}`}
      style={theme === "dark" ? { colorScheme: "dark" } : undefined}
    >
      <body className="antialiased">
        {theme === "system" && (
          <Script id="system-theme" strategy="beforeInteractive">
            {SYSTEM_THEME_SCRIPT}
          </Script>
        )}
        <I18nProvider locale={locale} haptics={haptics} theme={theme}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            {t("common.skipToContent")}
          </a>
          <ServiceWorkerRegister />
          <ThemeSync />
          <HapticsListener />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
