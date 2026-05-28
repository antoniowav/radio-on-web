@AGENTS.md

# Radio — Design System

A curated internet-radio web player. Hand-picked underground stations, no backend.
Stack: Next.js (App Router) + TypeScript + Tailwind v4 + hls.js. Stations live in a typed
array at `src/data/stations.ts`. Deployed on Vercel.

The product **is** the taste. Design carries the whole thing — treat it as the feature.

## Aesthetic: analog-radio warmth, editorial

Think a well-printed music zine meets a tactile hi-fi tuner. Warm paper, dark ink,
one confident accent per station, a real tuner/dial motif. Quiet, generous, confident.

### Type
- **Display (Fraunces)** — characterful high-contrast serif. Station names, headings, the wordmark.
  Use large, tight tracking, optical sizing. This is the personality.
- **UI (Space Grotesk)** — clean grotesk for labels, buttons, body, blurbs.
- **Mono (Space Mono)** — dial readouts, frequencies, kHz ticks, station index numbers.
  Mono is the "instrument" voice — use it for anything that reads like a measurement.

### Palette — warm paper & ink (CSS vars in globals.css)
- `--paper` #f3e9d8 — warm cream background
- `--paper-2` #ece0cb — recessed panel
- `--card` #fbf4e7 — raised card
- `--ink` #211b14 — near-black warm ink (text)
- `--ink-soft` #6c6153 — muted ink (secondary text)
- `--line` rgba(33,27,20,.14) — hairline rules
- `--accent` — **per-station**, set inline via the `--accent` custom property from `station.accent`.
  Default brand accent is vermilion #c8431f.

Each station ships its own `accent` hex. The active station themes the mini-player, the
now-playing card, focus rings, and the visualizer. Never hardcode a station color — read `--accent`.

### Texture
- Subtle paper **grain** overlay on the background (SVG fractal noise, very low opacity). Never on text.
- Hairline rules (`--line`) to divide sections, like a printed page.
- A horizontal **tuner dial** (ticks + needle) in the header is the signature motif.

### Motion
- Calm and physical. Eased, 200–400ms. The play/pause and now-playing bars are the only
  things that should feel "alive". No bouncy springs, no flashy entrances.
- The visualizer is the energy. (Currently a simulated equalizer — see note below.)

## Hard bans (do NOT do these)
- ❌ Inter / Geist / system-ui as the display face. ❌ Generic shadcn defaults.
- ❌ Neutral cool-gray palettes (`slate`/`zinc`/`gray`). Everything is warm.
- ❌ Centered-hero boilerplate, gradient blobs, glassmorphism.
- ❌ Per-station colors hardcoded in components — always theme via `--accent`.

## Architecture
- `src/data/stations.ts` — typed `Station[]` + `Category[]`, the single source of truth.
- `src/lib/player.tsx` — `PlayerProvider` + `usePlayer()`. Owns the single `<audio>` element,
  hls.js wiring, play/pause/volume/next/prev, favourites + volume persisted to localStorage,
  global keyboard shortcuts, and `?station=` deep-link selection.
- `src/components/` — `Header` (wordmark + tuner dial), `StationGrid`, `StationCard`,
  `MiniPlayer`, `Visualizer`.
- `PlayerProvider` + `MiniPlayer` live in `layout.tsx` so the player persists across the page.

### Visualizer & CORS (important)
Most internet-radio streams send **no CORS headers**. Routing such a stream through the Web
Audio API (`createMediaElementSource` → `AnalyserNode`) taints the element and **silences
playback**. Audio playing is the golden path — never risk it. So the visualizer is a
**simulated** equalizer driven by play state + volume + accent. It looks alive without
touching the audio graph. A real `AnalyserNode` is only safe for same-origin / MSE (hls.js)
sources — leave that as a future enhancement, gated per-stream.

### Stream handling
- `.m3u8` → hls.js (`Hls.isSupported()`), else native on Safari.
- Everything else → native `<audio>` (mp3/aac/icecast).
- Dead stream → show an "offline" state on the card and mini-player. Never crash.
