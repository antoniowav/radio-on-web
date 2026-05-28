import { Header } from "@/components/header";
import { StationGrid } from "@/components/station-grid";

export default function Home() {
  return (
    <main className="min-h-full pb-36">
      <Header />
      <div className="mx-auto max-w-7xl px-5 py-14">
        <StationGrid />
      </div>
      <footer className="mx-auto max-w-7xl px-5 pb-10">
        <p className="border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
          Curated for the love of internet radio · streams belong to their stations
        </p>
      </footer>
    </main>
  );
}
