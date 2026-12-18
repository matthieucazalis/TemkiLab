# TemkiLab

**Teste ton objectif avant de l'acheter.**

TemkiLab est une application web (Next.js) qui simule le rendu d'un objectif photo : focale, ouverture, flou d'arrière-plan,
cadrage et vitesse minimale avant bougé, **selon le boîtier choisi**. On compare ainsi des combinaisons boîtier + objectif
sans les posséder, et on enregistre ses réglages préférés (« setups ») dans son compte.

## Ce que fait l'application

| Domaine           | Contenu                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Simulateur**    | Page d'accueil (`/`) pour les comptes connectés : focale, ouverture, ratio, point de mise au point, décors à profondeur calculée (voir plus bas) |
| **Équivalences**  | Focale et ouverture équivalentes 24×36 selon le facteur de recadrage, vitesse minimale avant bougé (avec stabilisation du boîtier)              |
| **Catalogue**     | Profils de boîtier (capteur, ratios débloqués, stabilisation) et une trentaine d'objectifs (focale, ouverture max, couverture du capteur)     |
| **Setups**        | Enregistrer, renommer, mettre en favori, supprimer et rouvrir une combinaison de réglages (`/setups`, 50 maximum par compte)                  |
| **Comptes**       | Inscription, connexion, mot de passe oublié / réinitialisation par e-mail, déconnexion, session expirée                                       |
| **Sécurité**      | Mots de passe bcrypt, limitation des tentatives, redirections sûres, CSP et en-têtes de sécurité, isolation des données par utilisateur       |
| **Profil**        | Nom, photo, changement de mot de passe, export des données (RGPD), suppression du compte (anonymisation)                                      |
| **Réglages**      | Langue (FR / EN / DE), thème clair / sombre / système, retour haptique — enregistrés sur le compte                                            |
| **PWA**           | Manifeste, icônes, service worker, page hors ligne (`/offline`)                                                                              |
| **API REST**      | `/api/v1` : jeton révocable, profil, photo ; documentation `/api-docs` et OpenAPI                                                            |
| **Qualité**       | Tests unitaires, d'intégration et e2e (Playwright), Docker                                                                                   |

Les visiteurs non connectés voient une page vitrine ; la connexion donne accès au simulateur et aux setups.

### Le simulateur en bref

- **Deux modes** : _Général_ (aucune contrainte) et _Profil_ (le boîtier et l'objectif choisis limitent la focale, l'ouverture et les ratios).
- **Décors** : une mire plate (`chart`) et des scènes dessinées en couches de profondeur (`landscape`, `portrait`, `packshot`, `sport`). Le flou de chaque couche se calcule à partir de sa profondeur et du point de mise au point choisi par un clic.
- **Avertissements** : objectif qui ne couvre pas le capteur, focale équivalente inférieure à la scène de référence.

Le détail des formules et des règles est dans [`docs/SIMULATEUR.md`](docs/SIMULATEUR.md).

## Technologies

Next.js 16 (App Router) · React 19 · TypeScript · Prisma 7 + PostgreSQL · Auth.js (JWT) · Zod 4 · Tailwind CSS 4 ·
Vitest · Playwright · Docker.

## Démarrer en local

```bash
# 1. Configuration
cp .env.example .env            # puis renseigner AUTH_SECRET : openssl rand -base64 32
docker compose up -d            # PostgreSQL (base « temkilab ») + application des migrations

# 2. Dépendances, base de données, données de démonstration
npm install
npx prisma migrate dev
npm run db:seed                 # catalogue (boîtiers, objectifs) + compte de démonstration

# 3. Lancer
npm run dev                     # http://localhost:3000
```

Compte de démonstration créé par le seed : `demo@temkilab.test` / `Demo-temkilab-1`.

> `npm install` utilise `legacy-peer-deps` (fichier `.npmrc`) à cause d'un conflit de dépendances optionnelles :
> ne le supprime pas sans tester l'installation.

### Variables d'environnement

| Variable                                          | Rôle                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                    | Connexion PostgreSQL                                                                        |
| `AUTH_SECRET`                                     | Secret de signature des sessions                                                            |
| `AUTH_URL`                                        | Adresse publique du site (obligatoire en production : sert aux liens des e-mails)           |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Envoi des e-mails. Sans `SMTP_HOST`, le lien de réinitialisation s'écrit dans les journaux |

## Commandes

| Commande                     | Rôle                                         |
| ---------------------------- | -------------------------------------------- |
| `npm run dev`                | Site en développement                        |
| `npm run build` / `start`    | Build et lancement de production             |
| `npm run lint` / `typecheck` | ESLint / TypeScript                          |
| `npm run format`             | Prettier                                     |
| `npm test`                   | Tests unitaires                              |
| `npm run test:integration`   | Tests d'intégration (base `*_test`)          |
| `npm run test:e2e`           | Tests Playwright (base `*_test`)             |
| `npm run db:migrate`         | Nouvelle migration Prisma (développement)    |
| `npm run db:deploy`          | Applique les migrations (production)         |
| `npm run db:seed`            | Catalogue et compte de démonstration         |

## Structure

```
src/app/         Pages : (auth) connexion…, (app) setups / profil / réglages, api/v1, offline, legal, page d'accueil
src/components/  Composants : simulator/, setups/, auth/, shell/, landing/, ui/ (base shadcn)
src/hooks/       use-simulator (état du simulateur), use-storage (localStorage)
src/lib/         optics/ et simulator/ (logique pure), validators/ (Zod), auth, rate limit, API
src/services/    Logique métier — seule couche qui parle à Prisma
src/i18n/        Traductions FR / EN / DE (un fichier par domaine)
src/generated/   Client Prisma généré (ne pas modifier)
prisma/          Schéma, migrations, seed
docs/            Architecture, simulateur, API, i18n, tests, déploiement, planning
e2e/ tests/      Tests bout en bout et d'intégration
```

## Documentation

Tout est dans [`docs/`](docs/README.md) : architecture, simulateur, API, i18n, tests, déploiement, planning.

## État du projet

Le web (simulateur, setups, comptes, profil, réglages, PWA, API de base) est fonctionnel. **Prévu ou en pause** :
l'application mobile (Expo), l'exposition des setups et du catalogue dans l'API, le jumelage PC / mobile
(modèle `PairingSession` déjà présent dans le schéma) et l'authentification à deux facteurs (MFA).
Le suivi détaillé est dans [`docs/PLANNING.md`](docs/PLANNING.md).
