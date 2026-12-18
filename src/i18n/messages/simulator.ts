import type { DeepStrings } from "./types";

const fr = {
  title: "Simulateur",
  intro:
    "Règle la focale, l'ouverture et le ratio pour voir comment le cadrage change.",
  emptyCatalog:
    "Le catalogue de boîtiers et d'objectifs est vide. Lance 'npm run db:seed' pour le remplir.",
  preview: {
    label: "Aperçu du cadrage : zoom x{zoom}, ratio {ratio}",
    note: "Rendu de test : des lignes de repère, sans photo pour l'instant.",
    noteScene:
      "Scène illustrée : le flou dépend de la focale, de l'ouverture et de la distance au point net.",
  },
  mode: {
    title: "Mode",
    general: "Général",
    profile: "Profil",
    generalHint: "Valeurs plein format 24x36, sans contrainte de boîtier.",
    profileHint:
      "Les limites du boîtier et de l'objectif choisis s'appliquent.",
  },
  camera: {
    label: "Boîtier",
    placeholder: "Choisir un boîtier",
    info: "{sensor}, recadrage x{crop}, stabilisation {stops} IL",
    infoNoStab: "{sensor}, recadrage x{crop}, sans stabilisation",
    chooseHint: "Choisis un boîtier pour appliquer ses limites.",
  },
  lens: {
    label: "Objectif",
    placeholder: "Choisir un objectif",
  },
  focal: {
    label: "Focale",
    decrease: "Diminuer la focale",
    increase: "Augmenter la focale",
    locked: "Focale fixe : elle ne se règle pas.",
  },
  aperture: {
    label: "Ouverture",
    wider: "Ouverture plus grande",
    narrower: "Ouverture plus petite",
    limit: "Ouverture maximale de l'objectif : f/{value}",
  },
  ratio: {
    title: "Ratio",
    native: "Natif",
    numeric: "Recadrage numérique",
    all: "Tous les ratios",
    landscape: "Paysage",
    portrait: "Portrait",
    flip: "Inverser paysage et portrait",
  },
  readout: {
    title: "Équivalences",
    focalEq: "Focale équivalente 24x36",
    apertureEq: "Ouverture équivalente",
    minShutter: "Temps de pose maximal",
    minShutterHelp:
      "Au-delà de ce temps de pose sans trépied, le bougé devient probable.",
  },
  warning: {
    lensCoverage:
      "Cet objectif ne couvre pas entièrement le capteur de ce boîtier : les bords de l'image seraient noirs.",
    belowReference:
      "Cette focale est plus large que la scène de référence : le rendu reste à sa largeur maximale.",
  },
  shared: {
    banner:
      "Setup partagé par {name}. Enregistre-le pour en garder ta propre copie.",
  },
  focus: {
    title: "Mise au point",
    hint: "Clique sur l'image pour choisir le point net : le zoom se fait sur ce point.",
    near: "Premier plan",
    subject: "Sujet",
    far: "Arrière-plan",
  },
  stage: {
    grid: "Règle des tiers",
    gridOn: "Masquer la grille",
    gridOff: "Afficher la grille",
    exposure: "Exposition",
    scenes: "Scènes",
    sceneSoon: "Bientôt",
    sceneChart: "Mire",
    sceneLandscape: "Paysage",
    scenePortrait: "Portrait",
    scenePackshot: "Packshot",
    sceneSport: "Sport",
    sceneStickman: "Stickman",
    apertureRing: "Bague d'ouverture",
    focalRing: "Bague de focale",
  },
  panel: {
    gear: "Matériel",
    framing: "Cadrage",
    legal: "Informations légales",
  },
  sensor: {
    FULL_FRAME: "Plein format",
    APS_C: "APS-C",
    MICRO_43: "Micro 4/3",
    MEDIUM_FORMAT: "Moyen format",
  },
};

const en: DeepStrings<typeof fr> = {
  title: "Simulator",
  intro:
    "Adjust focal length, aperture and ratio to see how the framing changes.",
  emptyCatalog:
    "The camera and lens catalogue is empty. Run 'npm run db:seed' to fill it.",
  preview: {
    label: "Framing preview: zoom x{zoom}, ratio {ratio}",
    note: "Test render: guide lines only, no photo yet.",
    noteScene:
      "Illustrated scene: the blur depends on focal length, aperture and distance from the focus point.",
  },
  mode: {
    title: "Mode",
    general: "General",
    profile: "Profile",
    generalHint: "Full-frame 24x36 values, no camera constraints.",
    profileHint: "The limits of the chosen camera and lens apply.",
  },
  camera: {
    label: "Camera",
    placeholder: "Choose a camera",
    info: "{sensor}, crop factor x{crop}, {stops} stops of stabilisation",
    infoNoStab: "{sensor}, crop factor x{crop}, no stabilisation",
    chooseHint: "Choose a camera to apply its limits.",
  },
  lens: {
    label: "Lens",
    placeholder: "Choose a lens",
  },
  focal: {
    label: "Focal length",
    decrease: "Decrease focal length",
    increase: "Increase focal length",
    locked: "Prime lens: the focal length cannot be changed.",
  },
  aperture: {
    label: "Aperture",
    wider: "Wider aperture",
    narrower: "Narrower aperture",
    limit: "Widest aperture of the lens: f/{value}",
  },
  ratio: {
    title: "Ratio",
    native: "Native",
    numeric: "Digital crop",
    all: "All ratios",
    landscape: "Landscape",
    portrait: "Portrait",
    flip: "Switch between landscape and portrait",
  },
  readout: {
    title: "Equivalents",
    focalEq: "Equivalent focal length (24x36)",
    apertureEq: "Equivalent aperture",
    minShutter: "Slowest safe shutter time",
    minShutterHelp:
      "Beyond this shutter time without a tripod, camera shake becomes likely.",
  },
  warning: {
    lensCoverage:
      "This lens does not fully cover this camera's sensor: the image corners would be black.",
    belowReference:
      "This focal length is wider than the reference scene: the render stays at its widest.",
  },
  shared: {
    banner:
      "Setup shared by {name}. Save it to keep your own copy.",
  },
  focus: {
    title: "Focus",
    hint: "Click the image to choose the sharp point: zooming centres on it.",
    near: "Foreground",
    subject: "Subject",
    far: "Background",
  },
  stage: {
    grid: "Rule of thirds",
    gridOn: "Hide grid",
    gridOff: "Show grid",
    exposure: "Exposure",
    scenes: "Scenes",
    sceneSoon: "Soon",
    sceneChart: "Test chart",
    sceneLandscape: "Landscape",
    scenePortrait: "Portrait",
    scenePackshot: "Packshot",
    sceneSport: "Sport",
    sceneStickman: "Stickman",
    apertureRing: "Aperture ring",
    focalRing: "Focal length ring",
  },
  panel: {
    gear: "Gear",
    framing: "Framing",
    legal: "Legal information",
  },
  sensor: {
    FULL_FRAME: "Full frame",
    APS_C: "APS-C",
    MICRO_43: "Micro Four Thirds",
    MEDIUM_FORMAT: "Medium format",
  },
};

const de: DeepStrings<typeof fr> = {
  title: "Simulator",
  intro:
    "Stelle Brennweite, Blende und Seitenverhältnis ein und sieh, wie sich der Bildausschnitt ändert.",
  emptyCatalog:
    "Der Katalog mit Kameras und Objektiven ist leer. Führe 'npm run db:seed' aus, um ihn zu füllen.",
  preview: {
    label: "Vorschau des Bildausschnitts: Zoom x{zoom}, Verhältnis {ratio}",
    note: "Testdarstellung: nur Hilfslinien, noch kein Foto.",
    noteScene:
      "Illustrierte Szene: Die Unschärfe hängt von Brennweite, Blende und Abstand zum Fokuspunkt ab.",
  },
  mode: {
    title: "Modus",
    general: "Allgemein",
    profile: "Profil",
    generalHint: "Kleinbildwerte 24x36, keine Einschränkung durch die Kamera.",
    profileHint:
      "Es gelten die Grenzen der gewählten Kamera und des gewählten Objektivs.",
  },
  camera: {
    label: "Kamera",
    placeholder: "Kamera wählen",
    info: "{sensor}, Cropfaktor x{crop}, {stops} Blendenstufen Stabilisierung",
    infoNoStab: "{sensor}, Cropfaktor x{crop}, ohne Stabilisierung",
    chooseHint: "Wähle eine Kamera, um ihre Grenzen anzuwenden.",
  },
  lens: {
    label: "Objektiv",
    placeholder: "Objektiv wählen",
  },
  focal: {
    label: "Brennweite",
    decrease: "Brennweite verringern",
    increase: "Brennweite erhöhen",
    locked: "Festbrennweite: Sie lässt sich nicht verstellen.",
  },
  aperture: {
    label: "Blende",
    wider: "Größere Blende",
    narrower: "Kleinere Blende",
    limit: "Größte Blendenöffnung des Objektivs: f/{value}",
  },
  ratio: {
    title: "Seitenverhältnis",
    native: "Nativ",
    numeric: "Digitaler Zuschnitt",
    all: "Alle Seitenverhältnisse",
    landscape: "Querformat",
    portrait: "Hochformat",
    flip: "Zwischen Quer- und Hochformat wechseln",
  },
  readout: {
    title: "Äquivalente Werte",
    focalEq: "Äquivalente Brennweite (24x36)",
    apertureEq: "Äquivalente Blende",
    minShutter: "Längste sichere Belichtungszeit",
    minShutterHelp:
      "Bei längeren Belichtungszeiten ohne Stativ werden Verwacklungen wahrscheinlich.",
  },
  warning: {
    lensCoverage:
      "Dieses Objektiv deckt den Sensor dieser Kamera nicht vollständig ab: Die Bildecken wären schwarz.",
    belowReference:
      "Diese Brennweite ist weitwinkliger als die Referenzszene: Die Darstellung bleibt bei ihrer größten Weite.",
  },
  shared: {
    banner:
      "Setup geteilt von {name}. Speichere es, um eine eigene Kopie zu behalten.",
  },
  focus: {
    title: "Fokus",
    hint: "Klicke auf das Bild, um den scharfen Punkt zu wählen: Der Zoom richtet sich darauf aus.",
    near: "Vordergrund",
    subject: "Motiv",
    far: "Hintergrund",
  },
  stage: {
    grid: "Drittelregel",
    gridOn: "Raster ausblenden",
    gridOff: "Raster anzeigen",
    exposure: "Belichtung",
    scenes: "Szenen",
    sceneSoon: "Bald",
    sceneChart: "Testbild",
    sceneLandscape: "Landschaft",
    scenePortrait: "Porträt",
    scenePackshot: "Packshot",
    sceneSport: "Sport",
    sceneStickman: "Strichmännchen",
    apertureRing: "Blendenring",
    focalRing: "Brennweitenring",
  },
  panel: {
    gear: "Ausrüstung",
    framing: "Bildausschnitt",
    legal: "Rechtliche Hinweise",
  },
  sensor: {
    FULL_FRAME: "Kleinbild",
    APS_C: "APS-C",
    MICRO_43: "Micro Four Thirds",
    MEDIUM_FORMAT: "Mittelformat",
  },
};

export const simulator = { fr, en, de };
