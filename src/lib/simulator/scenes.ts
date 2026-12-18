// scènes en couches de profondeur
import { SCENES } from "./scene-data";

// ordre de la pellicule
export const SCENE_IDS = [
  "chart",
  "landscape",
  "portrait",
  "packshot",
  "sport",
] as const;
export type SceneId = (typeof SCENE_IDS)[number];
export type LayeredSceneId = Exclude<SceneId, "chart">;

// point normalisé (0 à 1)
export type Point = { x: number; y: number };

export type Shape =
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      fill: string;
      opacity?: number;
    }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string; opacity?: number }
  | {
      kind: "polygon";
      points: readonly (readonly [number, number])[];
      fill: string;
      opacity?: number;
    };

export type Layer = {
  depth: number; // 0 proche, 1 loin
  shapes: readonly Shape[];
};

// trois points de mise au point par scène
export type FocusTargets = { near: Point; subject: Point; far: Point };

export type Scene = {
  id: LayeredSceneId;
  width: number; // taille du dessin
  height: number;
  // couches du fond vers l'avant
  layers: readonly Layer[];
  focusTargets: FocusTargets;
};

function pointInPolygon(
  points: readonly (readonly [number, number])[],
  x: number,
  y: number,
): boolean {
  // lancer de rayon : points dans un polygone
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function containsPoint(shape: Shape, x: number, y: number): boolean {
  switch (shape.kind) {
    case "rect":
      return (
        x >= shape.x &&
        x <= shape.x + shape.width &&
        y >= shape.y &&
        y <= shape.y + shape.height
      );
    case "circle":
      return (x - shape.cx) ** 2 + (y - shape.cy) ** 2 <= shape.r ** 2;
    case "polygon":
      return pointInPolygon(shape.points, x, y);
  }
}

// profondeur de ce qu'on voit en (x, y)
export function depthAt(scene: Scene, x: number, y: number): number {
  let nearest = 1;
  for (const layer of scene.layers) {
    if (layer.depth < nearest && layer.shapes.some((s) => containsPoint(s, x, y))) {
      nearest = layer.depth;
    }
  }
  return nearest;
}

// scène de cet identifiant, sinon null (mire)
export function findScene(id: string): Scene | null {
  return SCENES.find((scene) => scene.id === id) ?? null;
}

// identifiant mis en avant dans la pellicule
export function resolveSceneId(id: string): SceneId {
  return SCENE_IDS.find((known) => known === id) ?? "chart";
}

export { SCENES };
