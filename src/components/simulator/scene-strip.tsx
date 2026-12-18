"use client";

import { useId } from "react";
import { SceneThumb } from "@/components/simulator/scene-layers";
import { useT } from "@/i18n/client";
import { findScene, resolveSceneId } from "@/lib/simulator/scenes";
import type { SessionAction } from "@/lib/simulator/session";

// scènes proposées (le Stickman arrive plus tard)
const TILES = [
  { id: "chart", key: "sceneChart", ready: true },
  { id: "landscape", key: "sceneLandscape", ready: true },
  { id: "portrait", key: "scenePortrait", ready: true },
  { id: "packshot", key: "scenePackshot", ready: true },
  { id: "sport", key: "sceneSport", ready: true },
  { id: "stickman", key: "sceneStickman", ready: false },
] as const;

// aperçu de la mire
function ChartThumb() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 60"
      className="absolute inset-0 size-full text-stage-fg"
      fill="none"
      stroke="currentColor"
      strokeOpacity={0.45}
    >
      <path d="M0 30H80M40 0V60M20 0V60M60 0V60M0 15H80M0 45H80" strokeOpacity={0.2} />
      <circle cx="40" cy="30" r="10" />
      <circle cx="40" cy="30" r="20" />
      <path d="M0 30H80M40 0V60" strokeWidth={1.6} strokeOpacity={0.8} />
    </svg>
  );
}

// rangée de vignettes de scènes
export function SceneStrip({
  sceneId,
  dispatch,
}: {
  sceneId: string;
  dispatch: (action: SessionAction) => void;
}) {
  const t = useT();
  const uid = useId().replace(/:/g, "");
  const current = resolveSceneId(sceneId);

  return (
    <div className="px-4 pb-4 pt-4 sm:px-6">
      <h2 className="mb-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-stage-muted">
        {t("simulator.stage.scenes")}
      </h2>
      <ul className="flex snap-x gap-2 overflow-x-auto [scrollbar-width:none] sm:grid sm:grid-cols-6 sm:overflow-visible">
        {TILES.map(({ id, key, ready }) => {
          const active = ready && current === id;
          const scene = ready ? findScene(id) : null;
          return (
            <li key={id} className="w-[6.25rem] shrink-0 snap-start sm:w-auto">
              <button
                type="button"
                disabled={!ready}
                aria-pressed={active}
                onClick={() => dispatch({ type: "setScene", sceneId: id })}
                className="group block w-full text-left outline-none disabled:cursor-not-allowed"
              >
                {/* vignette */}
                <span
                  className={`relative block aspect-[4/3] overflow-hidden rounded-xl bg-stage-2 transition-transform group-focus-visible:ring-2 group-focus-visible:ring-stage-fg/50 ${
                    active
                      ? "ring-2 ring-stage-fg"
                      : ready
                        ? "ring-1 ring-stage-line group-hover:-translate-y-0.5"
                        : "border border-dashed border-stage-line opacity-60"
                  }`}
                >
                  {scene ? (
                    <SceneThumb scene={scene} idPrefix={`${uid}-${id}`} />
                  ) : ready ? (
                    <ChartThumb />
                  ) : null}
                </span>
                {/* nom de la scène */}
                <span
                  className={`mt-1.5 block truncate text-xs ${
                    active
                      ? "font-medium text-stage-fg"
                      : "text-stage-muted group-hover:text-stage-fg"
                  }`}
                >
                  {t(`simulator.stage.${key}`)}
                  {!ready && (
                    <span className="ml-1 opacity-70">
                      ({t("simulator.stage.sceneSoon")})
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
