"use client";

import { stations } from "@/data/stations";
import { usePlayer } from "@/lib/player";
import { BroadcastIcon } from "@/components/icons";

function TunerDial({ accent, live }: { accent: string; live: boolean }) {
  const ticks = Array.from({ length: 49 });
  return (
    <div className="relative w-full select-none" aria-hidden="true">
      <div className="flex items-end justify-between">
        {ticks.map((_, i) => {
          const major = i % 6 === 0;
          return (
            <span
              key={i}
              className="w-px shrink-0 bg-ink/40"
              style={{ height: major ? 20 : i % 3 === 0 ? 12 : 7 }}
            />
          );
        })}
      </div>

      <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-ink-soft">
        {["88", "92", "96", "100", "104", "108"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>

      {/* needle */}
      <div
        className={`absolute -top-1 ${live ? "animate-[sweep_9s_ease-in-out_infinite_alternate]" : ""}`}
        style={{ left: live ? undefined : "62%" }}
      >
        <div
          className="h-[34px] w-[2px] rounded-full"
          style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
        />
        <div
          className="-ml-[3px] h-2 w-2 rotate-45"
          style={{ background: accent }}
        />
      </div>

      <style>{`@keyframes sweep { 0% { left: 8%; } 100% { left: 88%; } }`}</style>
    </div>
  );
}

export function Header() {
  const { current, playing } = usePlayer();
  const accent = current?.accent ?? "#c8431f";

  return (
    <header
      className="border-b border-line"
      style={{ ["--accent" as string]: accent }}
    >
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-8 sm:pt-14">
        <div className="flex items-start justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-ink-soft">
              <BroadcastIcon className="h-4 w-4" style={{ color: accent }} />
              Internet radio · curated
            </span>
            <h1 className="font-display text-6xl leading-[0.92] tracking-tight sm:text-7xl">
              Radio
            </h1>
            <p className="max-w-md text-pretty text-base leading-relaxed text-ink-soft">
              {stations.length} hand-picked underground stations. No accounts, no
              ads — just the good stuff, playing now.
            </p>
          </div>

          <div className="hidden flex-col items-end gap-2 pt-2 lg:flex">
            <span
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: playing ? accent : "var(--ink-soft)" }}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{
                  background: playing ? accent : "var(--ink-soft)",
                  boxShadow: playing ? `0 0 8px ${accent}` : "none",
                }}
              />
              {playing ? "On air" : "Standby"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/70">
              space · play / pause &nbsp; ← → · switch
            </span>
          </div>
        </div>

        <div className="mt-10">
          <TunerDial accent={accent} live={playing} />
        </div>
      </div>
    </header>
  );
}
