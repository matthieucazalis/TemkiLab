// du réglage au rendu : zone visible et flou
import { blurAmount } from "@/lib/optics/formulas";
import { depthAt, type Point, type Scene } from "./scenes";

export type Region = { x: number; y: number; w: number; h: number };

// zone de la scène visible dans le cadre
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

// intensité du flou (pédagogique)
export const BLUR_FACTOR = 0.0005;

// flou invisible en dessous : pas de filtre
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

// profondeur du plan net
export function focusDepthOf(scene: Scene, focusPoint?: Point): number {
  const point = focusPoint ?? scene.focusTargets.subject;
  return depthAt(scene, point.x * scene.width, point.y * scene.height);
}

// point de la scène vers le cadre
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

// point du cadre vers la scène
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
