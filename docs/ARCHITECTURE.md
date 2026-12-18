# Architecture de TemkiLab

TemkiLab est un simulateur d'objectifs photo : l'utilisateur règle focale, ouverture, ratio et point de mise au point, et voit
le rendu ainsi que les valeurs équivalentes 24×36. Il peut enregistrer ses réglages (« setups »).

Choix structurants :

- **Logique pure à part** : les formules optiques et les règles du simulateur sont des fonctions sans React ni base de
  données (`src/lib/optics`, `src/lib/simulator`). Elles se testent seules et pourront être réutilisées par le mobile.
- **Le serveur ne fait jamais confiance au client** : tout état envoyé (un setup, par exemple) est revalidé par Zod.
- **Une seule couche parle à la base** : les services.

## Vue d'ensemble

Règle d'or : les pages et les actions serveur ne parlent **jamais** directement à la base, elles passent par un
**service** (`src/services`), qui contient la logique métier et contrôle les droits.

```mermaid
flowchart LR
    N[Navigateur] --> P[proxy.ts<br/>session obligatoire]
    P --> UI[Pages et composants<br/>Next.js App Router]
    UI --> SA[Server Actions<br/>et routes]
    SA --> V[Validation Zod<br/>lib/validators]
    V --> S[Services<br/>logique métier]
    S --> DB[(PostgreSQL<br/>via Prisma)]
    AU[Auth.js<br/>sessions JWT] -.-> P
    AU -.-> SA
    UI --> L[lib/optics et lib/simulator<br/>logique pure]
    M[App mobile<br/>Expo, en pause] -.-> API[API REST<br/>/api/v1]
    API --> S
```

## Organisation du dépôt

```
src/
├─ app/            Pages (App Router)
│  ├─ page.tsx     Vitrine (visiteur) ou simulateur (connecté)
│  ├─ (auth)/      Connexion, inscription, mot de passe oublié / réinitialisation
│  ├─ (app)/       Espace connecté : setups, profile, settings (layout commun)
│  ├─ api/v1/      API REST : auth/token, me, me/avatar, openapi.json
│  ├─ api/auth/    Auth.js
│  ├─ api-docs/    Documentation lisible de l'API
│  ├─ legal/       Confidentialité et mentions légales
│  └─ offline/     Page affichée sans réseau (service worker)
├─ components/
│  ├─ simulator/   SimulatorApp, viseur, bagues (ExposureDeck), panneau de contrôle, pellicule de décors, relevé
│  ├─ setups/      Vignettes de setups
│  ├─ auth/ shell/ landing/ ui/
├─ hooks/          use-simulator (useReducer branché sur la logique pure), use-storage (localStorage)
├─ i18n/           Traductions FR / EN / DE (voir I18N.md)
├─ lib/
│  ├─ optics/      formulas.ts (équivalences, flou, pose), ratios.ts
│  ├─ simulator/   reducer, session, controls, framing, scenes, scene-data, readout, preset
│  ├─ validators/  Schémas Zod (simulateur, preset, objectif, auth, texte)
│  └─ …            auth, session, rate-limit, api, openapi, mail, avatar, format
├─ services/       Logique métier (la seule couche qui parle à Prisma)
├─ generated/      Client Prisma généré
└─ proxy.ts        Protection des routes (session obligatoire)
prisma/            Schéma, migrations, seed (catalogue + compte de démonstration)
public/sw.js       Service worker (page hors ligne)
```

## Couches du simulateur

```mermaid
flowchart TD
    UI[SimulatorApp<br/>composants] --> H[useSimulator<br/>hook]
    H --> SES[session.ts<br/>état + choix du catalogue]
    SES --> RED[reducer.ts<br/>actions + normalizeState]
    RED --> OPT[optics/ratios.ts<br/>ratios autorisés]
    UI --> RO[readout.ts<br/>focale / ouverture / pose équivalentes]
    RO --> F[optics/formulas.ts]
    UI --> FR[framing.ts<br/>zone visible, flou par couche]
    FR --> F
    FR --> SC[scenes.ts / scene-data.ts<br/>couches de profondeur]
    UI --> SP[SavePreset] --> ACT[setups/actions.ts] --> PS[preset.service.ts]
```

Le détail est dans [SIMULATEUR.md](SIMULATEUR.md).

## Sécurité

| Sujet                    | Mesure                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Mots de passe            | bcrypt (`bcryptjs`)                                                                                                                      |
| Tentatives de connexion  | 5 par e-mail et 20 par IP sur 15 min ; réinitialisation : 3 par e-mail et 10 par IP                                                      |
| Sessions                 | Auth.js, JWT ; `requireUser()` revérifie que le compte existe et n'est pas supprimé                                                      |
| Isolation des données    | Chaque requête sur un setup filtre sur `userId` ; un setup d'autrui est « introuvable », son existence n'est jamais révélée               |
| Données reçues           | Revalidées par Zod (`strictObject` : champs inconnus refusés) ; l'état du simulateur est revalidé à chaque lecture en base               |
| Redirections             | `safeCallbackPath` : pas de redirection vers un site externe                                                                             |
| En-têtes                 | CSP et en-têtes de sécurité (`next.config.ts`)                                                                                           |
| API                      | Jeton haché en base, écritures par jeton uniquement (anti-CSRF) — voir [API.md](API.md)                                                  |
| RGPD                     | Export JSON (profil + setups), suppression par anonymisation (les setups sont effacés), purge des données techniques expirées             |

## Modèle de données

Modèles (`prisma/schema.prisma`) :

| Modèle               | Rôle                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `User`               | Compte : e-mail, nom, mot de passe haché, préférences (langue, thème, haptique), avatar, `deletedAt`      |
| `ApiToken`           | Jeton d'API (haché, expiration, dernier usage)                                                            |
| `PasswordResetToken` | Jeton de réinitialisation (haché, usage unique, expiration)                                               |
| `RateLimit`          | Compteurs de tentatives (clé, compteur, début de fenêtre)                                                 |
| `CameraProfile`      | Boîtier : type de capteur, facteur de recadrage, ratio natif, ratios débloqués, stabilisation (en stops)  |
| `Lens`               | Objectif : marque, modèle, zoom / fixe, plage de focale, ouverture max, couverture du capteur, prix estimé |
| `SimulationPreset`   | Setup d'un utilisateur : nom, favori, `state` (JSON validé), objectif et boîtier associés (facultatifs)   |
| `PairingSession`     | Prévu pour le jumelage PC / mobile par PIN (**pas encore utilisé**)                                       |

Énumérations : `SensorType` (`FULL_FRAME`, `APS_C`, `MICRO_43`, `MEDIUM_FORMAT`), `LensType` (`ZOOM`, `PRIME`).

```mermaid
erDiagram
    User ||--o{ ApiToken : possède
    User ||--o{ PasswordResetToken : demande
    User ||--o{ SimulationPreset : enregistre
    Lens |o--o{ SimulationPreset : "utilisé dans"
    CameraProfile |o--o{ SimulationPreset : "utilisé dans"
```

Points de conception :

- `SimulationPreset.state` est du **JSON** : il est versionné (`version: 1`) et revalidé à la lecture. Un état corrompu
  ou d'une ancienne version donne la session de départ au lieu de faire planter la page.
- Supprimer un objectif ou un boîtier du catalogue ne casse pas les setups : la relation passe à `null` (`SetNull`) et
  le simulateur remet l'état dans les règles de ce qui reste.
- Supprimer un utilisateur supprime en cascade ses jetons et ses setups.

## Ajouter une fonctionnalité (marche à suivre)

1. **Modèle** : ajouter le modèle dans `prisma/schema.prisma`, puis `npm run db:migrate`.
2. **Service** : `src/services/xxx.service.ts` — logique métier et contrôle des droits (toujours filtrer par `userId`).
3. **Validation** : schéma Zod dans `src/lib/validators/` (les messages d'erreur sont des clés i18n).
4. **Interface** : page dans `src/app/(app)/xxx/` + Server Actions ; textes dans `src/i18n/messages/`.
5. **API** : route dans `src/app/api/v1/`, enveloppée par `withUser`, décrite dans `src/lib/openapi.ts`.
6. **Suppression de compte / export** : compléter `src/services/account.service.ts` si le modèle est lié à `User`.
7. **Tests** : service (`tests/integration`), règles pures (`src/**/*.test.ts`), parcours (`e2e/`).
