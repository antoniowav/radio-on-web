"use client";

import { categories, stations, type Station } from "@/data/stations";
import { usePlayer } from "@/lib/player";
import { StationCard } from "@/components/station-card";

function Group({
  label,
  blurb,
  items,
}: {
  label: string;
  blurb: string;
  items: Station[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-3xl tracking-tight">{label}</h2>
          <p className="text-sm text-ink-soft">{blurb}</p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-ink-soft">
          {String(items.length).padStart(2, "0")}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((station) => (
          <StationCard key={station.id} station={station} />
        ))}
      </div>
    </section>
  );
}

export function StationGrid() {
  const { favourites } = usePlayer();

  const favStations = favourites
    .map((id) => stations.find((s) => s.id === id))
    .filter((s): s is Station => Boolean(s));

  return (
    <div className="flex flex-col gap-16">
      {favStations.length > 0 && (
        <Group
          label="Favourites"
          blurb="The stations you keep coming back to."
          items={favStations}
        />
      )}
      {categories.map((cat) => (
        <Group
          key={cat.id}
          label={cat.label}
          blurb={cat.blurb}
          items={stations.filter((s) => s.category === cat.id)}
        />
      ))}
    </div>
  );
}
