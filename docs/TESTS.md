# Tests

| Niveau       | Outil      | Où                   | Commande                   | Base de données    |
| ------------ | ---------- | -------------------- | -------------------------- | ------------------ |
| Unitaires    | Vitest     | `src/**/*.test.ts`   | `npm test`                 | Non                |
| Intégration  | Vitest     | `tests/integration/` | `npm run test:integration` | **Oui** (`*_test`) |
| Bout en bout | Playwright | `e2e/`               | `npm run test:e2e`         | **Oui** (`*_test`) |

Environ 270 cas de test au total, dont la grande majorité en unitaire.

## Bases de test

Les tests d'intégration et e2e créent et suppriment des données : ils **refusent** de tourner sur une base dont le
nom ne se termine pas par `_test`.

```bash
# créer la base de test (une fois), puis appliquer les migrations
docker compose exec db createdb -U postgres temkilab_test
DATABASE_URL=postgresql://postgres:password@localhost:5432/temkilab_test npx prisma migrate deploy

DATABASE_URL=postgresql://postgres:password@localhost:5432/temkilab_test npm run test:integration
npm run test:e2e        # construit le site et le lance sur le port 3100
```

(Les identifiants ci-dessus sont ceux de `docker-compose.yml`, réservés au développement local.)

## Ce qui est couvert

### Unitaires (sans base de données)

| Domaine            | Fichiers                                                                   | Ce qui est vérifié                                                                  |
| ------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Optique            | `lib/optics/formulas.test.ts`, `ratios.test.ts`                            | Équivalences, flou, pose maximale, valeurs invalides, ratios par mode               |
| Simulateur         | `lib/simulator/reducer`, `session`, `controls`, `framing`, `scenes`, `preset` | Règles de cohérence, choix du catalogue, plages de focale / ouverture, zone visible et flou, décors, réouverture d'un setup |
| Validation         | `lib/validators/simulator`, `preset`, `lens`                               | État du simulateur, setups, filtres de recherche d'objectifs (bornes, valeurs par défaut, paramètre inconnu) |
| Sécurité           | `lib/rate-limit.test.ts`, `lib/safe-redirect.test.ts`                      | Fenêtres de limitation, redirections sûres                                          |
| Compte / divers    | `lib/avatar.test.ts`, `lib/format.test.ts`                                 | Photo de profil, formats de date                                                    |
| i18n               | `i18n/i18n.test.ts`                                                        | Mêmes clés, variables et pluriels dans les 3 langues                                |
| API                | `lib/openapi.test.ts`                                                      | Chaque chemin décrit a bien un `route.ts`                                           |

### Intégration (avec base `*_test`)

- `auth.test.ts` : inscription concurrente, limitation de connexion, réinitialisation du mot de passe (jeton à usage unique, expiré, inventé), purge.
- `presets.test.ts` : enregistrement et relecture, objectif / boîtier inconnus ignorés, ordre de la liste (favoris d'abord), renommage et suppression, **isolation entre utilisateurs**, limite par compte, présence des setups dans l'export RGPD, effacement à la suppression du compte.
- `account.test.ts` : export sans mot de passe, refus avec un mauvais mot de passe, anonymisation et suppression des jetons.

### Bout en bout (Playwright)

`auth` (inscription / connexion / déconnexion), `access` (routes protégées, redirection), `profile`, `settings` (langue, thème),
`pwa`, `api`, `responsive`.

## Ce qui manque

À ajouter en priorité :

1. **E2E du parcours principal** : se connecter → régler le simulateur → enregistrer un setup → le retrouver dans `/setups` → le rouvrir → le renommer, le mettre en favori, le supprimer. C'est la fonctionnalité centrale et elle n'a aucun test de bout en bout (les e2e actuels ne touchent `/setups` que pour vérifier la protection de l'accès).
2. **Intégration du catalogue** : `catalog.service` (ordre des boîtiers et objectifs) et un setup dont l'objectif est supprimé du catalogue (la relation doit passer à `null`).
3. **Message d'erreur de la limite de 50 setups** côté interface (la limite elle-même est testée en intégration).
4. **Composants** : aucun test de composant React (viseur, bagues, panneau) ; à envisager si le rendu se complexifie.
5. **API presets / catalogue** : tests d'intégration et e2e quand les routes existeront.

## Écrire un test

- **Règle métier ou formule** : test unitaire à côté du fichier (`xxx.test.ts`) — c'est le plus rapide, et c'est pour cela que la logique est pure.
- **Service qui écrit en base** : test d'intégration dans `tests/integration/` (helpers dans `helpers.ts`).
- **Parcours utilisateur** : e2e dans `e2e/` (helpers dans `helpers.ts`).
