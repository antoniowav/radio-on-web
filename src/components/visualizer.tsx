"use client";

import { useEffect, useRef } from "react";

type Props = {
  active: boolean;
  accent: string;
  /** 0..1 — scales amplitude of the *simulated* fallback only. */
  intensity?: number;
  bars?: number;
  className?: string;
  /**
   * Returns a live AnalyserNode when the current stream is CORS-clean, so we
   * can draw the real spectrum. When it returns null we fall back to a
   * believable simulated equalizer (most streams send no CORS headers, and
   * routing them through Web Audio would taint and silence playback).
   */
  getAnalyser?: () => AnalyserNode | null;
};

export function Visualizer({
  active,
  accent,
  intensity = 1,
  bars = 48,
  className,
  getAnalyser,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const levelsRef = useRef<number[]>([]);
  const freqRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const stateRef = useRef({ active, accent, intensity, getAnalyser });
  stateRef.current = { active, accent, intensity, getAnalyser };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (levelsRef.current.length !== bars) {
      levelsRef.current = new Array(bars).fill(0.05);
    }

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let t = 0;
    const draw = () => {
      const { active: on, accent: color, intensity: amp, getAnalyser: ga } =
        stateRef.current;
      t += 0.05;
      ctx.clearRect(0, 0, width, height);

      const gap = 2;
      const barW = (width - gap * (bars - 1)) / bars;
      // Canvas can be 0-width when hidden (e.g. mobile) — skip drawing.
      if (width <= 0 || height <= 0 || barW <= 0) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }
      const r = Math.min(barW / 2, 2);
      const levels = levelsRef.current;

      // Pull real spectrum if a live analyser is available.
      const analyser = on ? ga?.() ?? null : null;
      if (analyser) {
        const binCount = analyser.frequencyBinCount;
        if (!freqRef.current || freqRef.current.length !== binCount) {
          freqRef.current = new Uint8Array(binCount);
        }
        analyser.getByteFrequencyData(freqRef.current);
      }

      for (let i = 0; i < bars; i++) {
        let target: number;
        if (analyser && freqRef.current) {
          // Map bars across the lower ~85% of bins (top bins are mostly empty),
          // with a mild curve so bass spreads out a little.
          const buf = freqRef.current;
          const usable = Math.floor(buf.length * 0.85);
          const frac = i / (bars - 1);
          const bin = Math.min(usable - 1, Math.floor(frac ** 1.25 * usable));
          target = Math.max(0.04, (buf[bin] / 255) ** 1.1);
        } else if (on) {
          // Simulated fallback: layered sines + jitter, bass-heavy falloff.
          const wave =
            0.5 +
            0.28 * Math.sin(t + i * 0.5) +
            0.18 * Math.sin(t * 1.7 + i * 0.22) +
            0.12 * Math.sin(t * 0.6 + i);
          const jitter = Math.random() * 0.18;
          const falloff = 1 - (i / bars) * 0.35;
          target = Math.max(0.04, Math.min(1, (wave + jitter) * falloff * amp));
        } else {
          target = 0.04 + 0.01 * Math.sin(t * 0.4 + i);
        }

        // Asymmetric smoothing: snap up, ease down — like a real meter.
        const cur = levels[i];
        levels[i] =
          target > cur ? cur + (target - cur) * 0.5 : cur + (target - cur) * 0.18;

        const h = Math.max(1, levels[i] * height);
        const x = i * (barW + gap);
        const y = height - h;
        ctx.fillStyle = color;
        ctx.globalAlpha = on ? 0.55 + levels[i] * 0.45 : 0.22;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, h, r);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [bars]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
