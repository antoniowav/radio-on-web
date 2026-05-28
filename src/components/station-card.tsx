"use client";

import type { Station } from "@/data/stations";
import { usePlayer } from "@/lib/player";
import {
  HeartIcon,
  NowPlayingBars,
  PauseIcon,
  PlayIcon,
} from "@/components/icons";

export function StationCard({ station }: { station: Station }) {
  const { current, playing, status, select, isFavourite, toggleFavourite } =
    usePlayer();

  const isCurrent = current?.id === station.id;
  const isPlaying = isCurrent && playing;
  const fav = isFavourite(station.id);

  const stateLabel = !isCurrent
    ? null
    : status === "loading"
      ? "Tuning…"
      : status === "error"
        ? "Offline"
        : isPlaying
          ? "On air"
          : "Paused";

  return (
    <button
      type="button"
      onClick={() => select(station.id)}
      aria-pressed={isCurrent}
      aria-label={`Play ${station.name}`}
      style={{ ["--accent" as string]: station.accent }}
      className={`group relative flex w-full flex-col gap-4 rounded-2xl border p-5 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
        isCurrent
          ? "border-[var(--accent)] bg-card shadow-[0_2px_0_var(--accent)]"
          : "border-line bg-card/70 hover:-translate-y-0.5 hover:border-line hover:bg-card hover:shadow-[0_6px_24px_-12px_rgba(33,27,20,0.4)]"
      }`}
    >
      {/* accent spine */}
      <span
        className="absolute left-0 top-5 bottom-5 w-[3px] rounded-full transition-opacity duration-300"
        style={{
          background: "var(--accent)",
          opacity: isCurrent ? 1 : 0,
        }}
      />

      <div className="flex items-start justify-between gap-3">
        <span
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300"
          style={{
            borderColor: isCurrent ? "var(--accent)" : "var(--line)",
            color: isCurrent ? "var(--accent)" : "var(--ink)",
            background: isCurrent ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
          }}
        >
          {isPlaying ? (
            <PauseIcon className="h-4 w-4" />
          ) : (
            <PlayIcon className="h-4 w-4" />
          )}
        </span>

        <span
          role="button"
          tabIndex={0}
          aria-label={fav ? "Remove from favourites" : "Add to favourites"}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(station.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              toggleFavourite(station.id);
            }
          }}
          className={`-m-1 rounded-full p-1 transition-colors duration-200 hover:text-[var(--accent)] ${
            fav ? "text-[var(--accent)]" : "text-ink-soft/50"
          }`}
        >
          <HeartIcon className="h-[18px] w-[18px]" filled={fav} />
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-2xl leading-[1.05] tracking-tight">
          {station.name}
        </h3>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
          {station.location}
        </p>
      </div>

      <p className="text-sm leading-relaxed text-ink-soft">{station.blurb}</p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-1.5">
          {station.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft"
            >
              {tag}
            </span>
          ))}
        </div>

        {stateLabel && (
          <span
            className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
            style={{ color: status === "error" ? "var(--ink-soft)" : "var(--accent)" }}
          >
            {isPlaying && <NowPlayingBars />}
            {stateLabel}
          </span>
        )}
      </div>
    </button>
  );
}
