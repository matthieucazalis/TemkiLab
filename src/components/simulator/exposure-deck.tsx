"use client";

import { LOCALE_TAGS } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import {
  apertureFloor,
  availableApertures,
  focalRange,
} from "@/lib/simulator/controls";
import type { CatalogLens, SessionAction } from "@/lib/simulator/session";
import type { SimulatorState } from "@/lib/validators/simulator";

// crans visibles de chaque côté de l'ouverture
const RING_REACH = 2;

const CARD = "rounded-2xl bg-stage-fg/5 p-3.5 ring-1 ring-stage-line";
const CAPTION =
  "text-[0.68rem] font-medium uppercase tracking-[0.14em] text-stage-muted";
const ROUND_BUTTON =
  "grid size-8 place-items-center rounded-lg bg-stage-fg/5 text-stage-fg outline-none transition-colors hover:bg-stage-fg/10 focus-visible:ring-2 focus-visible:ring-stage-fg/50 disabled:pointer-events-none disabled:opacity-30";

// flèche des boutons gauche et droite
function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
    </svg>
  );
}

// réglages : focale (curseur) et ouverture (bague à crans)
export function ExposureDeck({
  sim,
  lens,
  dispatch,
}: {
  sim: SimulatorState;
  lens: CatalogLens | null;
  dispatch: (action: SessionAction) => void;
}) {
  const t = useT();
  const tag = LOCALE_TAGS[useLocale()];
  const number = (value: number, maxDigits = 2) =>
    value.toLocaleString(tag, { maximumFractionDigits: maxDigits });

  const range = focalRange(sim.mode, lens);
  const floor = apertureFloor(sim.mode, lens);
  const apertures = availableApertures(floor, sim.aperture);

  // position de l'ouverture choisie dans la liste
  const index = Math.max(0, apertures.indexOf(sim.aperture));
  const ring = Array.from(
    { length: RING_REACH * 2 + 1 },
    (_, slot) => slot - RING_REACH,
  );

  function stepFocal(delta: number) {
    dispatch({ type: "setFocal", focal: sim.focal + delta });
  }

  return (
    <div className="grid gap-3 px-4 pt-4 sm:grid-cols-2 sm:px-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      {/* focale */}
      <div className={CARD}>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="sim-focal" className={CAPTION}>
            {t("simulator.focal.label")}
          </label>
          <div className="flex items-center">
            <button
              type="button"
              aria-label={t("simulator.focal.decrease")}
              disabled={range.locked || sim.focal <= range.min}
              onClick={() => stepFocal(-1)}
              className={ROUND_BUTTON}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label={t("simulator.focal.increase")}
              disabled={range.locked || sim.focal >= range.max}
              onClick={() => stepFocal(1)}
              className={ROUND_BUTTON}
            >
              <Chevron direction="right" />
            </button>
          </div>
        </div>
        <output
          htmlFor="sim-focal"
          className="block font-mono text-3xl font-semibold leading-tight tabular-nums"
        >
          {number(sim.focal, 1)}
          <span className="ml-1 text-sm font-normal text-stage-muted">mm</span>
        </output>
        <div className="relative mt-1">
          <div className="focal-ticks pointer-events-none absolute inset-x-0 bottom-0 h-5" />
          <input
            id="sim-focal"
            type="range"
            aria-label={t("simulator.stage.focalRing")}
            min={range.min}
            max={range.max}
            step={1}
            value={sim.focal}
            disabled={range.locked}
            onChange={(event) =>
              dispatch({ type: "setFocal", focal: event.target.valueAsNumber })
            }
            className="dial relative block w-full"
          />
        </div>
        <div className="flex justify-between font-mono text-[0.68rem] tabular-nums text-stage-muted">
          <span>{range.min} mm</span>
          {range.locked && <span>{t("simulator.focal.locked")}</span>}
          <span>{range.max} mm</span>
        </div>
      </div>

      {/* ouverture : valeur choisie au centre, voisines autour */}
      <div className={CARD}>
        <div className="flex items-center justify-between gap-3">
          <span id="sim-aperture-label" className={CAPTION}>
            {t("simulator.aperture.label")}
          </span>
          {floor !== null && (
            <span className="text-[0.68rem] text-stage-muted">
              {t("simulator.aperture.limit", { value: number(floor) })}
            </span>
          )}
        </div>
        <output className="block font-mono text-3xl font-semibold leading-tight tabular-nums">
          <span className="mr-0.5 text-sm font-normal text-stage-muted">
            f/
          </span>
          {number(sim.aperture)}
        </output>
        <div
          role="group"
          aria-labelledby="sim-aperture-label"
          className="mt-3 flex items-center gap-1"
        >
          <button
            type="button"
            aria-label={t("simulator.aperture.wider")}
            disabled={index <= 0}
            onClick={() =>
              dispatch({ type: "setAperture", aperture: apertures[index - 1] })
            }
            className={ROUND_BUTTON}
          >
            <Chevron direction="left" />
          </button>
          <div className="grid flex-1 grid-cols-5 items-center">
            {ring.map((offset) => {
              const value = apertures[index + offset];
              if (value === undefined) return <span key={offset} />;
              const active = offset === 0;
              return (
                <button
                  key={offset}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    dispatch({ type: "setAperture", aperture: value })
                  }
                  className={`mx-0.5 rounded-lg py-1.5 font-mono tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-stage-fg/50 ${
                    active
                      ? "bg-stage-fg text-sm font-medium text-stage"
                      : Math.abs(offset) === 1
                        ? "bg-stage-fg/5 text-xs text-stage-muted hover:bg-stage-fg/10 hover:text-stage-fg"
                        : "bg-stage-fg/5 text-[0.68rem] text-stage-muted/70 hover:bg-stage-fg/10 hover:text-stage-fg"
                  }`}
                >
                  {number(value)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-label={t("simulator.aperture.narrower")}
            disabled={index >= apertures.length - 1}
            onClick={() =>
              dispatch({ type: "setAperture", aperture: apertures[index + 1] })
            }
            className={ROUND_BUTTON}
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </div>
  );
}
