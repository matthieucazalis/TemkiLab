"use client";

import type { ReactNode } from "react";
import { SceneThumb } from "@/components/simulator/scene-layers";
import { useT } from "@/i18n/client";
import { findScene, resolveSceneId } from "@/lib/simulator/scenes";

// Les noms de scènes existent déjà dans la pellicule du simulateur.
const SCENE_KEYS = {
  chart: "simulator.stage.sceneChart",
  landscape: "simulator.stage.sceneLandscape",
  portrait: "simulator.stage.scenePortrait",
  packshot: "simulator.stage.scenePackshot",
  sport: "simulator.stage.sceneSport",
  stickman: "simulator.stage.sceneStickman",
} as const;

// La vignette d'un setup : la scène dessinée, ou un quadrillage pour la mire.
// `children` : pastilles à poser sur l'image (favori, partage…).
export function SetupArt({
  sceneId,
  idPrefix,
  children,
}: {
  sceneId: string | null;
  idPrefix: string;
  children?: ReactNode;
}) {
  const t = useT();
  const id = sceneId ? resolveSceneId(sceneId) : "chart";
  const scene = sceneId ? findScene(sceneId) : null;

  return (
    <div className="relative aspect-[3/2] overflow-hidden bg-muted">
      {scene ? (
        <SceneThumb scene={scene} idPrefix={idPrefix} />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 80"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full text-foreground/25"
        >
          <path
            d="M0 20H120M0 40H120M0 60H120M30 0V80M60 0V80M90 0V80"
            stroke="currentColor"
            strokeWidth="0.6"
            fill="none"
          />
          <circle cx="60" cy="40" r="24" stroke="currentColor" strokeWidth="0.8" fill="none" />
          <circle cx="60" cy="40" r="12" stroke="currentColor" strokeWidth="0.8" fill="none" />
        </svg>
      )}
      <span className="absolute bottom-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[0.7rem] font-medium text-white">
        {t(SCENE_KEYS[id])}
      </span>
      {children}
    </div>
  );
}

// « 85 mm  f/1.8  4:5 », sans unité à traduire.
export function specLine(
  summary: { focal: number; aperture: number; ratio: string },
  number: (value: number) => string,
) {
  return `${number(summary.focal)} mm  f/${number(summary.aperture)}  ${summary.ratio}`;
}
