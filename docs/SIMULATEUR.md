# Le simulateur

Toute la logique est dans des **fonctions pures** (sans React ni base de données) : on donne des valeurs, on récupère
des valeurs. L'interface (`src/components/simulator/`) ne fait que les brancher.

## Formules optiques (`src/lib/optics/formulas.ts`)

| Grandeur                      | Formule                                          | Fonction              |
| ----------------------------- | ------------------------------------------------ | --------------------- |
| Focale équivalente 24×36      | `focale × facteur de recadrage`                  | `equivalentFocal`     |
| Ouverture équivalente         | `ouverture × facteur de recadrage`               | `equivalentAperture`  |
| Facteur de zoom du cadre      | `max(1, focale éq. / 24 mm)`                     | `zoomFactor`          |
| Intensité de flou d'une couche | `(focale éq. / ouverture éq.) × |profondeur − plan net|` | `blurAmount`    |
| Pose maximale avant bougé     | `2^stops de stabilisation / focale éq.` (secondes) | `minShutterSeconds` |

Les fonctions lèvent une `RangeError` si une valeur est invalide (nombre non positif, profondeur hors de 0..1…).

- **24 mm** (`REFERENCE_FOCAL_EQ`) est la largeur de la scène de référence : en dessous, le zoom reste ×1 et un
  avertissement s'affiche (`isBelowReference`).
- Le flou est **pédagogique, pas physiquement exact** : `BLUR_FACTOR` convertit l'intensité en écart-type, rapporté à la
  hauteur du cadre pour que le flou garde la même taille visible quel que soit le zoom. Sous `MIN_VISIBLE_BLUR_RATIO`, aucun
  filtre n'est appliqué.

## Ratios (`src/lib/optics/ratios.ts`)

Ratios connus : `3:2`, `4:3`, `1:1`, `16:9`, `3:5`, `4:5`, `5:7`, en paysage ou en portrait.

- Mode **Général** : tous les ratios, `3:2` par défaut.
- Mode **Profil** : le ratio natif du boîtier, plus ceux qu'il débloque (`unlockedRatios`). Le ratio natif est le défaut.

## État du simulateur (`src/lib/validators/simulator.ts`)

Un seul objet, versionné, qui est aussi ce que l'on enregistre dans un setup :

| Champ        | Contrainte                                                      |
| ------------ | --------------------------------------------------------------- |
| `version`    | `1`                                                             |
| `mode`       | `GENERAL` ou `PROFILE`                                          |
| `sceneId`    | identifiant du décor (`^[a-z0-9][a-z0-9_-]{0,63}$`)             |
| `focal`      | 1 à 2000 mm (focale réelle)                                     |
| `aperture`   | f/0,7 à f/64                                                    |
| `ratio`      | `{ value: "3:2", orientation: "landscape" \| "portrait" }`      |
| `tilt`       | −45° à 45° (utile seulement pour le décor `stickman`, sinon 0)  |
| `focusPoint` | `{ x, y }` entre 0 et 1, facultatif (par défaut : le sujet)     |

Le schéma est strict : tout champ inconnu est refusé. Valeur de départ : `DEFAULT_SIMULATOR_STATE` (35 mm, f/2,8, 3:2 paysage).

## Règles de cohérence (`reducer.ts`)

`normalizeState` remet toujours l'état dans les règles, quelle que soit l'action :

- **Mode Profil + objectif choisi** : la focale est bornée à la plage de l'objectif (focale fixe : curseur verrouillé) et
  l'ouverture ne peut pas être plus grande que son ouverture maximale.
- **Ratio** non autorisé par le boîtier → remplacé par le ratio par défaut.
- **Inclinaison** remise à 0 hors du décor `stickman`.
- **Point de mise au point** ramené dans 0..1.

Les actions (`applyAction`) : changer de décor, de mode, de focale, d'ouverture, de ratio, inverser l'orientation,
incliner, choisir le point de mise au point, appliquer un lot de changements. Une valeur non finie est ignorée.

`session.ts` ajoute le choix du catalogue (boîtier, objectif) à l'état. Changer de boîtier ou d'objectif renormalise
l'état ; changer de décor remet le point de mise au point sur le sujet ; un identifiant inconnu du catalogue est ignoré.

## Ce que le panneau propose (`controls.ts`)

- Plage de focale : celle de l'objectif en mode Profil, sinon 10–600 mm.
- Ouvertures : f/1, 1,2, 1,4, 1,8, 2, 2,8, 4, 5,6, 8, 11, 16, 22, filtrées par l'ouverture maximale de l'objectif
  (qui est ajoutée telle quelle, par exemple f/4,5, si elle n'est pas usuelle).

## Décors et rendu (`scenes.ts`, `scene-data.ts`, `framing.ts`)

- `chart` : une mire plate, sans profondeur (aucun flou).
- `landscape`, `portrait`, `packshot`, `sport` : dessins en **couches** de profondeur (0 = proche, 1 = loin), faits de
  formes simples (rectangles, cercles, polygones). Pas d'image : la profondeur est connue exactement, c'est elle qui
  donne le flou. Chaque décor a trois points de mise au point (proche, sujet, loin).
- `stickman` : prévu (l'inclinaison existe déjà dans l'état), pas encore dessiné.

Du réglage au rendu :

1. `visibleRegion` calcule la zone du décor visible dans le cadre (ratio + zoom, centrée sur le point de mise au point, sans sortir du décor).
2. `focusDepthOf` donne la profondeur du plan net (celle de ce qui est sous le point de mise au point).
3. `layerBlurStd` donne le flou de chaque couche.
4. `sceneToFrame` / `frameToScene` convertissent les coordonnées dans les deux sens (un clic sur l'image devient un point de mise au point).

## Relevé et avertissements (`readout.ts`)

`computeReadout` renvoie la focale équivalente, l'ouverture équivalente et la pose maximale. En mode Général, le facteur de
recadrage vaut 1 et la stabilisation 0. `lensCoversSensor` compare la couverture de l'objectif au capteur (du plus petit
au plus grand : Micro 4/3 < APS-C < plein format < moyen format) ; un objectif qui ne couvre pas le capteur déclenche un avertissement.

## Setups (`preset.service.ts`, `setups/actions.ts`)

- Création : nom de 2 à 60 caractères, **50 setups maximum par compte**, état complet revalidé côté serveur.
- Un objectif ou un boîtier inconnu au moment de l'enregistrement est ignoré plutôt que de faire échouer l'opération.
- Liste : favoris d'abord, puis les plus récents.
- Lecture, renommage, favori, suppression : toujours filtrés par `userId`.
- Réouverture : `/?preset=<id>` ; `restoreSession` retrouve les réglages, oublie ce qui a disparu du catalogue et
  renormalise. Un état illisible donne la session de départ.

## Ajouter un décor, un objectif ou un boîtier

- **Décor** : ajouter l'identifiant dans `SCENE_IDS` (`scenes.ts`), ses couches dans `scene-data.ts`, ses textes dans
  `src/i18n/messages/simulator.ts` (3 langues).
- **Objectif / boîtier** : ajouter une entrée dans `prisma/seed.mts` (`src/lib/validators/lens.ts` ne valide que les filtres de recherche d'objectifs, pas les entrées du catalogue), puis relancer `npm run db:seed`.
