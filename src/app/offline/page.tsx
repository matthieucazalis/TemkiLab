import { AppIcon } from "@/components/icons";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("common.offlineTitle") };
}

// Cette page est mise en cache par le service worker et affichée SANS réseau :
// elle ne doit donc dépendre de rien d'extérieur (ni Tailwind, ni JavaScript).
// Style en ligne, icône en SVG intégré, simple lien pour réessayer.
// Le thème sombre vient de la classe « dark » de <html> (réglage « sombre »,
// ou « système » via le petit script du layout, lui aussi en ligne).
const STYLE = `
html{background:#f5f3e6}
html.dark{background:#0f1c2c}
body{margin:0}
/* lien d'évitement du layout : masqué tant qu'il n'a pas le focus */
a[href="#main-content"]:not(:focus){
  position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);
}
.off{
  --bg:#f5f3e6;--fg:#1b2430;--muted:#5d6670;--btn:#2f5e8c;--btn-fg:#f8f6e9;
  min-height:100dvh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:12px;padding:24px;text-align:center;
  background:var(--bg);color:var(--fg);
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
}
html.dark .off{
  --bg:#0f1c2c;--fg:#e6edf4;--muted:#9fb0c4;--btn:#8fb4dc;--btn-fg:#0f1c2c;
}
.off svg{color:var(--muted)}
.off h1{margin:0;font-size:24px;font-weight:700}
.off p{margin:0;max-width:320px;font-size:15px;line-height:1.5;color:var(--muted)}
.off a{
  margin-top:8px;padding:10px 22px;border-radius:999px;
  background:var(--btn);color:var(--btn-fg);
  font-size:15px;font-weight:600;text-decoration:none;
}
.off a:focus-visible{outline:2px solid var(--btn);outline-offset:3px}
`;

export default async function OfflinePage() {
  const t = await getT();

  return (
    <main id="main-content" className="off">
      <style>{STYLE}</style>
      <AppIcon name="offline" size={48} />
      <h1>{t("common.offlineTitle")}</h1>
      <p>{t("common.offlineText")}</p>
      {/* Lien classique voulu : une vraie navigation (pas de transition
          côté client, qui échouerait sans réseau). */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">{t("common.retry")}</a>
    </main>
  );
}
