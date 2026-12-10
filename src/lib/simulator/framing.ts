// Du réglage au rendu : quelle partie de la scène est visible, et de combien
// chaque couche est floue. Fonctions pures, sans React.
import { blurAmount } from "@/lib/optics/formulas";
import { depthAt, type Point, type Scene } from "./scenes";

export type Region = { x: number; y: number; w: number; h: number };

// Zone de la scène que le cadre laisse voir. À ×1, c'est la plus grande zone
// qui a le ratio du cadre et tient dans la scène ; le zoom la réduit.
// `center` (coordonnées 0..1 de la scène) est le point sur lequel on cadre :
// la zone se centre dessus, sans jamais sortir de la scène. Sans lui, on cadre
// au centre. Un point près d'un bord donne donc une zone collée à ce bord.
export function visibleRegion(
  sceneWidth: number,
  sceneHeight: number,
  aspect: number,
  zoom: number,
  center: Point = { x: 0.5, y: 0.5 },
): Region {
  if (![sceneWidth, sceneHeight, aspect, zoom].every((v) => Number.isFinite(v) && v > 0)) {
    throw new RangeError("visibleRegion attend des nombres strictement positifs");
  }
  let w: number;
  let h: number;
  if (aspect >= sceneWidth / sceneHeight) {
    w = sceneWidth;
    h = sceneWidth / aspect;
  } else {
    h = sceneHeight;
    w = sceneHeight * aspect;
  }
  w /= zoom;
  h /= zoom;
  const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
  return {
    x: clamp(center.x * sceneWidth - w / 2, sceneWidth - w),
    y: clamp(center.y * sceneHeight - h / 2, sceneHeight - h),
    w,
    h,
  };
}

// Constante de réglage (pédagogique, pas physique) : transforme l'intensité
// de flou de blurAmount en écart-type du flou, rapporté à la hauteur du cadre.
// Ainsi le flou garde la même taille VISIBLE quel que soit le zoom.
export const BLUR_FACTOR = 0.0005;

// En dessous de ce rapport (écart-type / hauteur du cadre), le flou ne se voit
// pas : on n'applique aucun filtre.
export const MIN_VISIBLE_BLUR_RATIO = 0.0004;

export function layerBlurStd(input: {
  focalEq: number;
  apertureEq: number;
  depth: number;
  focusDepth: number;
  regionHeight: number;
}): number {
  const { regionHeight, ...optics } = input;
  return blurAmount(optics) * BLUR_FACTOR * regionHeight;
}

// Profondeur du plan net : celle de ce qui se trouve au point de mise au point
// (le sujet de la scène tant que l'utilisateur n'a rien choisi).
export function focusDepthOf(scene: Scene, focusPoint?: Point): number {
  const point = focusPoint ?? scene.focusTargets.subject;
  return depthAt(scene, point.x * scene.width, point.y * scene.height);
}

// Rend un point de la scène (coordonnées 0..1) en coordonnées du cadre
// (0..1 aussi), vu à travers la zone visible. Hors du cadre : null.
export function sceneToFrame(
  scene: Pick<Scene, "width" | "height">,
  region: Region,
  point: Point,
): Point | null {
  const x = (point.x * scene.width - region.x) / region.w;
  const y = (point.y * scene.height - region.y) / region.h;
  if (x < 0 || x > 1 || y < 0 || y > 1) return null;
  return { x, y };
}

// Le chemin inverse : un point du cadre (0..1) devient un point de la scène
// (0..1). C'est ce qu'un clic sur l'image donne comme point de mise au point.
export function frameToScene(
  scene: Pick<Scene, "width" | "height">,
  region: Region,
  point: Point,
): Point {
  return {
    x: (region.x + point.x * region.w) / scene.width,
    y: (region.y + point.y * region.h) / scene.height,
  };
}
