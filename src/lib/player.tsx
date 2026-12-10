"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import type Hls from "hls.js";
import { type Station, stations, stationById } from "@/data/stations";

type Status = "idle" | "loading" | "playing" | "error";

type PlayerValue = {
  current: Station | null;
  status: Status;
  playing: boolean;
  volume: number;
  favourites: string[];
  select: (id: string) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  toggleFavourite: (id: string) => void;
  isFavourite: (id: string) => boolean;
  /** Live analyser when the current station streams real audio (CORS), else null. */
  getAnalyser: () => AnalyserNode | null;
};

const PlayerContext = createContext<PlayerValue | null>(null);

const LS_FAVS = "radio:favourites";
const LS_VOL = "radio:volume";

const isHls = (url: string) => url.includes(".m3u8");

/**
 * Web Audio routing (for the real spectrum) is desktop-only. On phones the OS
 * audio session can be taken by another app (an Instagram reel, a call); when
 * it comes back the AudioContext has been interrupted and often runs at a
 * different hardware sample rate, and WebKit resamples the media element into
 * robotic, glitchy audio. iOS also suspends AudioContexts in the background.
 * A plain <audio> element is handled natively in both cases, so phones always
 * use it and the visualizer falls back to its simulated mode.
 */
const webAudioSafe = () =>
  typeof window !== "undefined" &&
  !window.matchMedia("(any-pointer: coarse)").matches;

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  // Two elements: `cors` is routed through Web Audio for a real spectrum;
  // `plain` plays everything else untouched so a non-CORS stream is never
  // silenced by a tainted Web Audio graph. Exactly one is active at a time.
  const plainRef = useRef<HTMLAudioElement | null>(null);
  const corsRef = useRef<HTMLAudioElement | null>(null);
  const activeRef = useRef<HTMLAudioElement | null>(null);

  const hlsRef = useRef<Hls | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const analysingRef = useRef(false); // current station is real-data (CORS)
  const fellBackRef = useRef(false); // guard against fallback loops
  // Cleared for the rest of the session if the AudioContext is ever
  // interrupted: after that its output can't be trusted to sound right.
  const webAudioOkRef = useRef(true);

  const currentIdRef = useRef<string | null>(null);
  const volumeRef = useRef(0.8);

  const searchParams = useSearchParams();

  const [currentId, setCurrentId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.8);
  const [favourites, setFavourites] = useState<string[]>([]);

  const current = currentId ? stationById(currentId) ?? null : null;

  const fallbackToPlain = useCallback((station: Station) => {
    const plain = plainRef.current;
    if (!plain) return;
    fellBackRef.current = true;
    analysingRef.current = false;
    corsRef.current?.pause();
    activeRef.current = plain;
    plain.src = station.stream;
    plain.volume = volumeRef.current;
    void plain.play().catch(() => {
      setStatus("error");
      setPlaying(false);
    });
  }, []);

  // — init —
  useEffect(() => {
    const plain = new Audio();
    plain.preload = "none";
    const cors = new Audio();
    cors.preload = "none";
    cors.crossOrigin = "anonymous";
    plainRef.current = plain;
    corsRef.current = cors;

    const onPlaying = (e: Event) => {
      if (e.target !== activeRef.current) return;
      setPlaying(true);
      setStatus("playing");
    };
    const onWaiting = (e: Event) => {
      if (e.target !== activeRef.current) return;
      setStatus("loading");
    };
    const onPause = (e: Event) => {
      if (e.target !== activeRef.current) return;
      setPlaying(false);
    };
    const onError = (e: Event) => {
      if (e.target !== activeRef.current) return;
      // A CORS stream that fails to load (e.g. prod origin not allowed) is
      // retried once on the plain element so playback never silently dies.
      if (e.target === corsRef.current && !fellBackRef.current) {
        const station = currentIdRef.current
          ? stationById(currentIdRef.current)
          : null;
        if (station) {
          fallbackToPlain(station);
          return;
        }
      }
      setPlaying(false);
      setStatus("error");
    };

    for (const el of [plain, cors]) {
      el.addEventListener("playing", onPlaying);
      el.addEventListener("waiting", onWaiting);
      el.addEventListener("pause", onPause);
      el.addEventListener("error", onError);
    }

    let vol = 0.8;
    try {
      const savedVol = localStorage.getItem(LS_VOL);
      if (savedVol !== null) vol = Math.min(1, Math.max(0, Number(savedVol)));
      const savedFavs = localStorage.getItem(LS_FAVS);
      if (savedFavs) setFavourites(JSON.parse(savedFavs));
    } catch {
      // ignore unavailable/private-mode localStorage
    }
    plain.volume = vol;
    cors.volume = vol;
    volumeRef.current = vol;
    setVolumeState(vol);

    const deepLink = searchParams.get("station");
    if (deepLink && stationById(deepLink)) {
      setCurrentId(deepLink);
      currentIdRef.current = deepLink;
    }

    return () => {
      for (const el of [plain, cors]) {
        el.removeEventListener("playing", onPlaying);
        el.removeEventListener("waiting", onWaiting);
        el.removeEventListener("pause", onPause);
        el.removeEventListener("error", onError);
        el.pause();
      }
      hlsRef.current?.destroy();
      hlsRef.current = null;
      void ctxRef.current?.close();
    };
    // run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ensureAnalyser = useCallback(() => {
    if (ctxRef.current) return;
    const cors = corsRef.current;
    if (!cors) return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      const source = ctx.createMediaElementSource(cors);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      // WebKit reports "interrupted" when the OS takes the audio session.
      // Stop routing through Web Audio from then on; the next play uses the
      // plain element.
      ctx.addEventListener("statechange", () => {
        if ((ctx.state as string) !== "interrupted") return;
        webAudioOkRef.current = false;
        analysingRef.current = false;
        if (activeRef.current === cors) cors.pause();
      });
      ctxRef.current = ctx;
      analyserRef.current = analyser;
    } catch {
      analyserRef.current = null;
    }
  }, []);

  const loadAndPlay = useCallback(
    async (station: Station) => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
      fellBackRef.current = false;

      const useCors =
        Boolean(station.cors) &&
        !isHls(station.stream) &&
        webAudioOkRef.current &&
        webAudioSafe();
      const el = useCors ? corsRef.current : plainRef.current;
      const other = useCors ? plainRef.current : corsRef.current;
      if (!el) return;

      other?.pause();
      el.pause();
      activeRef.current = el;
      analysingRef.current = useCors;
      setStatus("loading");

      try {
        if (useCors) {
          ensureAnalyser();
          await ctxRef.current?.resume();
        }

        if (isHls(station.stream) && !el.canPlayType("application/vnd.apple.mpegurl")) {
          const { default: Hls } = await import("hls.js");
          if (Hls.isSupported()) {
            const hls = new Hls({ enableWorker: true });
            hls.loadSource(station.stream);
            hls.attachMedia(el);
            hls.on(Hls.Events.ERROR, (_e, data) => {
              if (data.fatal) setStatus("error");
            });
            hlsRef.current = hls;
          } else {
            el.src = station.stream;
          }
        } else {
          el.src = station.stream;
        }

        el.volume = volumeRef.current;
        await el.play();
      } catch {
        if (useCors && !fellBackRef.current) {
          fallbackToPlain(station);
        } else {
          setStatus("error");
          setPlaying(false);
        }
      }
    },
    [ensureAnalyser, fallbackToPlain],
  );

  const select = useCallback(
    (id: string) => {
      const station = stationById(id);
      if (!station) return;
      if (id === currentIdRef.current && playing) {
        activeRef.current?.pause();
        return;
      }
      setCurrentId(id);
      currentIdRef.current = id;
      void loadAndPlay(station);
    },
    [playing, loadAndPlay],
  );

  const toggle = useCallback(() => {
    if (!currentIdRef.current) {
      select(stations[0].id);
      return;
    }
    if (playing) {
      activeRef.current?.pause();
    } else {
      const station = stationById(currentIdRef.current);
      if (station) void loadAndPlay(station);
    }
  }, [playing, select, loadAndPlay]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const idx = currentIdRef.current
        ? stations.findIndex((s) => s.id === currentIdRef.current)
        : -1;
      const nextIdx = (idx + dir + stations.length) % stations.length;
      select(stations[nextIdx].id);
    },
    [select],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    if (plainRef.current) plainRef.current.volume = clamped;
    if (corsRef.current) corsRef.current.volume = clamped;
    try {
      localStorage.setItem(LS_VOL, String(clamped));
    } catch {
      // ignore
    }
  }, []);

  const toggleFavourite = useCallback((id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem(LS_FAVS, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavourite = useCallback(
    (id: string) => favourites.includes(id),
    [favourites],
  );

  const getAnalyser = useCallback(
    () => (analysingRef.current ? analyserRef.current : null),
    [],
  );

  // — global keyboard shortcuts —
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.isContentEditable)
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.code === "ArrowRight") {
        next();
      } else if (e.code === "ArrowLeft") {
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev]);

  // — keep the URL ?station= in sync for shareable deep links —
  useEffect(() => {
    if (!currentId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("station", currentId);
    window.history.replaceState(null, "", url);
  }, [currentId]);

  const value = useMemo<PlayerValue>(
    () => ({
      current,
      status,
      playing,
      volume,
      favourites,
      select,
      toggle,
      next,
      prev,
      setVolume,
      toggleFavourite,
      isFavourite,
      getAnalyser,
    }),
    [
      current,
      status,
      playing,
      volume,
      favourites,
      select,
      toggle,
      next,
      prev,
      setVolume,
      toggleFavourite,
      isFavourite,
      getAnalyser,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
