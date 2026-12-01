// Contenu centré d'une page d'authentification : titre, sous-titre, formulaire.
// `m-auto` centre le bloc ; si la fenêtre est trop basse, seule cette colonne
// défile (la page elle-même reste fixe).
export function AuthFormShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main-content" className="m-auto w-full max-w-sm space-y-6 py-6">
      <header className="space-y-1.5">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
      </header>
      {children}
    </main>
  );
}
