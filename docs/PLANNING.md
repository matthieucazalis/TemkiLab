# Planning et suivi

Dernière mise à jour : décembre 2026. Légende : ✅ fait · 🟡 en cours / partiel · ⏸ en pause · ☐ à faire.

## Jalons

| Jalon | Contenu                                  | État | Détail                                                                                       |
| ----- | ---------------------------------------- | ---- | -------------------------------------------------------------------------------------------- |
| 1     | Cahier des charges, maquettes            | 🟡   | Cahier des charges suivi dans le code ; dossiers `diagrammes/` et `maquettes/` encore vides   |
| 2     | Modèle de données, services              | ✅   | Utilisateurs, catalogue (boîtiers, objectifs), setups ; `PairingSession` créé mais inutilisé  |
| 3     | Interface web                            | ✅   | Simulateur, setups, profil, réglages, vitrine, pages légales, FR / EN / DE, thème, PWA        |
| 4     | API et application mobile                | ⏸   | API : jeton, profil, photo. Setups / catalogue et application mobile en pause                  |
| 5     | Tests, documentation, déploiement        | 🟡   | Tests unitaires solides, e2e du simulateur manquants ; documentation mise à jour ; Docker prêt |

## Fonctionnalités

| Fonctionnalité                                             | État |
| ---------------------------------------------------------- | ---- |
| Comptes (inscription, connexion, mot de passe oublié)      | ✅   |
| Profil, photo, export et suppression RGPD                  | ✅   |
| Langues FR / EN / DE, thème clair / sombre / système       | ✅   |
| PWA et page hors ligne                                     | ✅   |
| Simulateur : focale, ouverture, ratio, point de mise au point | ✅ |
| Équivalences, pose maximale, avertissements                | ✅   |
| Catalogue de boîtiers et d'objectifs (seed)                | ✅   |
| Décors : mire, paysage, portrait, packshot, sport          | ✅   |
| Décor « stickman » (inclinaison)                           | ☐    |
| Setups : enregistrer, renommer, favori, supprimer, rouvrir | ✅   |
| API : jeton, profil, photo                                 | ✅   |
| API : setups et catalogue                                  | ☐    |
| Application mobile (Expo)                                  | ⏸   |
| Jumelage PC / mobile par PIN (`PairingSession`)            | ⏸   |
| Authentification à deux facteurs (MFA)                     | ☐    |
| E2E du parcours simulateur → setup                         | ☐    |
| Schémas UML / MCD et maquettes dans `docs/`                | ☐    |

## Reste à faire (par priorité)

1. Test e2e « créer, enregistrer, rouvrir un setup » et tests d'intégration du catalogue (voir [TESTS.md](TESTS.md)).
2. Compléter `docs/diagrammes/` (MCD à partir du schéma Prisma, diagramme de classes / séquence du simulateur) et `docs/maquettes/`.
3. Décider du sort de `PairingSession` : l'implémenter (jumelage mobile) ou le retirer du schéma.
4. Authentification à deux facteurs : choisir la méthode (TOTP par application d'authentification en priorité), ajouter les champs
   au modèle `User`, les codes de secours, et limiter les tentatives (réutiliser `RateLimit`).
5. Reprise du mobile : exposer setups et catalogue dans `/api/v1` (voir [API.md](API.md)), puis l'application Expo.
6. Ajouter le décor « stickman ».

## Dette technique

- `src/i18n/messages/dashboard.ts` : reliquat d'une page qui n'existe plus (le simulateur est sur `/`).
- Redirections `/dashboard` et `/simulator` vers `/` dans `next.config.ts` : à garder tant que d'anciens liens circulent.
- Prix des objectifs (`estimatedPrice`, `priceUpdatedAt`) saisis à la main dans le seed : à rafraîchir ou à retirer s'ils ne sont pas affichés.
- Flou du rendu « pédagogique » (constante `BLUR_FACTOR`) : à documenter auprès des utilisateurs s'il est présenté comme réaliste.
