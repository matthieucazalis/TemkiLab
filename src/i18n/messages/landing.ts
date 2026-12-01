import type { DeepStrings } from "./types";

const fr = {
  tagline: "Teste ton objectif avant de l'acheter.",
  intro:
    "TemkiLab simule le rendu d'un objectif : focale, ouverture, flou d'arrière-plan et cadrage, selon le boîtier de ton choix.",
  ctaLogin: "Se connecter",
  ctaRegister: "Créer un compte",
  featuresTitle: "Tout pour bien choisir",
  f1Title: "Focale et cadrage",
  f1Text:
    "Fais varier la focale et le ratio, avec le recadrage propre à chaque capteur.",
  f2Title: "Ouverture et flou",
  f2Text:
    "Vois la profondeur de champ évoluer avec l'ouverture et le point de mise au point.",
  f3Title: "Boîtiers et objectifs",
  f3Text:
    "Un catalogue d'objectifs et des profils de capteur pour appliquer les vraies contraintes.",
  f4Title: "Tes setups",
  f4Text:
    "Bientôt : enregistre tes combinaisons préférées et retrouve-les dans ton espace.",
  finalTitle: "Prêt à cadrer ?",
  finalText: "Crée un compte gratuitement et lance le simulateur.",
};

const en: DeepStrings<typeof fr> = {
  tagline: "Try your lens before you buy it.",
  intro:
    "TemkiLab simulates how a lens renders: focal length, aperture, background blur and framing, for the camera body you choose.",
  ctaLogin: "Sign in",
  ctaRegister: "Create an account",
  featuresTitle: "Everything to choose well",
  f1Title: "Focal length and framing",
  f1Text:
    "Change the focal length and ratio, with the crop that belongs to each sensor.",
  f2Title: "Aperture and blur",
  f2Text:
    "Watch the depth of field change with the aperture and the focus point.",
  f3Title: "Bodies and lenses",
  f3Text:
    "A lens catalogue and sensor profiles to apply real-world constraints.",
  f4Title: "Your setups",
  f4Text:
    "Coming soon: save your favourite combinations and find them in your space.",
  finalTitle: "Ready to frame?",
  finalText: "Create a free account and start the simulator.",
};

const de: DeepStrings<typeof fr> = {
  tagline: "Teste dein Objektiv, bevor du es kaufst.",
  intro:
    "TemkiLab simuliert die Wirkung eines Objektivs: Brennweite, Blende, Hintergrundunschärfe und Bildausschnitt, passend zum gewählten Kameragehäuse.",
  ctaLogin: "Anmelden",
  ctaRegister: "Konto erstellen",
  featuresTitle: "Alles für die richtige Wahl",
  f1Title: "Brennweite und Bildausschnitt",
  f1Text:
    "Ändere Brennweite und Seitenverhältnis, mit dem Crop des jeweiligen Sensors.",
  f2Title: "Blende und Unschärfe",
  f2Text:
    "Sieh, wie sich die Schärfentiefe mit Blende und Fokuspunkt verändert.",
  f3Title: "Gehäuse und Objektive",
  f3Text:
    "Ein Objektivkatalog und Sensorprofile, um echte Vorgaben anzuwenden.",
  f4Title: "Deine Setups",
  f4Text:
    "Bald: Speichere deine liebsten Kombinationen und finde sie in deinem Bereich wieder.",
  finalTitle: "Bereit für den Bildausschnitt?",
  finalText: "Erstelle ein kostenloses Konto und starte den Simulator.",
};

export const landing = { fr, en, de };
