"use client";

import { usePlayer } from "@/lib/player";
import { Visualizer } from "@/components/visualizer";
import {
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  VolumeIcon,
} from "@/components/icons";

export function MiniPlayer() {
  const {
    current,
    playing,
    status,
    volume,
    toggle,
    next,
    prev,
    setVolume,
    isFavourite,
    toggleFavourite,
    getAnalyser,
  } = usePlayer();

  const accent = current?.accent ?? "#c8431f";
  const fav = current ? isFavourite(current.id) : false;

  const statusText =
    status === "loading"
      ? "Tuning in…"
      : status === "error"
        ? "Stream offline"
        : playing
          ? "On air"
          : current
            ? "Paused"
            : "Pick a station";

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50"
      style={{ ["--accent" as string]: accent }}
    >
      <div className="mx-auto max-w-7xl px-3 pb-3 sm:px-5 sm:pb-4">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-card/95 shadow-[0_-2px_40px_-16px_rgba(33,27,20,0.55)] backdrop-blur">
          {/* accent top hairline */}
          <span
            className="absolute inset-x-0 top-0 h-[2px]"
            style={{ background: "var(--accent)" }}
          />

          <div className="flex items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-5 sm:py-3">
            {/* transport */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous station"
                className="rounded-full p-2 text-ink transition-colors hover:text-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <PrevIcon className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause" : "Play"}
                className="flex h-11 w-11 items-center justify-center rounded-full text-paper transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                style={{ background: "var(--accent)" }}
              >
                {playing ? (
                  <PauseIcon className="h-5 w-5" />
                ) : (
                  <PlayIcon className="h-5 w-5 translate-x-[1px]" />
                )}
              </button>

              <button
                type="button"
                onClick={next}
                aria-label="Next station"
                className="rounded-full p-2 text-ink transition-colors hover:text-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <NextIcon className="h-5 w-5" />
              </button>
            </div>

            {/* now playing */}
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.16em]"
                    style={{
                      color:
                        status === "error" ? "var(--ink-soft)" : "var(--accent)",
                    }}
                  >
                    {statusText}
                  </span>
                </div>
                <p className="truncate font-display text-lg leading-tight">
                  {current ? current.name : "Radio"}
                </p>
                <p className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                  {current ? current.location : "24 hand-picked stations"}
                </p>
              </div>

              {/* visualizer — hidden on the smallest screens */}
              <Visualizer
                active={playing}
                accent={accent}
                intensity={0.4 + volume * 0.6}
                getAnalyser={getAnalyser}
                className="hidden h-10 flex-1 md:block"
              />
            </div>

            {/* favourite + volume */}
            <div className="flex items-center gap-3">
              {current && (
                <button
                  type="button"
                  onClick={() => toggleFavourite(current.id)}
                  aria-label={fav ? "Remove from favourites" : "Add to favourites"}
                  className={`rounded-full p-2 transition-colors hover:text-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    fav ? "text-[var(--accent)]" : "text-ink-soft"
                  }`}
                >
                  <HeartIcon className="h-5 w-5" filled={fav} />
                </button>
              )}

              <div className="hidden items-center gap-2 sm:flex">
                <VolumeIcon className="h-5 w-5 text-ink-soft" muted={volume === 0} />
                <input
                  type="range"
                  className="dial w-20 lg:w-28"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
