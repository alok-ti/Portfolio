"use client";

import { useEffect, useRef } from "react";
import { createFluidSimulation, type FluidSimulation } from "./fluid-simulation";
import { create2DFallback, type Fallback2D } from "./fluid-fallback";

/**
 * FluidCanvas — full-spectrum rainbow fluid cursor background.
 *
 * Every gesture spawns a 4-hue ribbon (colours spaced ~60–90° apart on
 * the wheel) at slight spatial offsets, advancing hue with cursor travel
 * (~18px per step) so even a short swipe paints a vivid rainbow aurora.
 * Page load runs a 2-second multi-point rainbow wave; clicks burst in 6
 * hues; after 3s idle, soft multi-colour edge drifts keep the canvas
 * alive. Strong vorticity twists hues into liquid marble. DPR capped at
 * 2, pauses when hidden, disabled under prefers-reduced-motion, with a
 * Canvas 2D fallback when WebGL is unavailable.
 */

type Engine = FluidSimulation | Fallback2D;

/** Full 18-colour rainbow spectrum palette (spec). */
const PALETTE: Array<[number, number, number]> = [
  [1.0, 0.09, 0.267], // #FF1744 Crimson
  [1.0, 0.322, 0.322], // #FF5252 Coral
  [1.0, 0.427, 0.0], // #FF6D00 Orange
  [1.0, 0.569, 0.0], // #FF9100 Tangerine
  [1.0, 0.839, 0.0], // #FFD600 Gold
  [1.0, 0.933, 0.345], // #FFEE58 Yellow
  [0.682, 0.918, 0.0], // #AEEA00 Acid Lime
  [0.0, 0.902, 0.463], // #00E676 Green
  [0.114, 0.914, 0.714], // #1DE9B6 Mint
  [0.0, 0.749, 0.647], // #00BFA5 Teal
  [0.0, 0.898, 1.0], // #00E5FF Cyan
  [0.0, 0.69, 1.0], // #00B0FF Sky Blue
  [0.161, 0.475, 1.0], // #2979FF Cobalt
  [0.239, 0.353, 0.996], // #3D5AFE Indigo
  [0.396, 0.122, 1.0], // #651FFF Violet
  [0.667, 0.0, 1.0], // #AA00FF Purple
  [0.835, 0.0, 0.976], // #D500F9 Orchid
  [0.961, 0.0, 0.341], // #F50057 Hot Magenta
];

/** 4 ribbon hues per move: 80°, 100°, 80° apart on the colour wheel. */
const WHEEL_OFFSETS = [0, 4, 9, 13];
const SPLAT_FORCE = 5200;
const AUTO_WAVE_DURATION = 2.0;
const IDLE_AFTER_MS = 3000;
const DRIFT_INTERVAL_MS = 750;

export default function FluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const engine: Engine | null =
      createFluidSimulation(canvas) ?? create2DFallback(canvas);
    if (!engine) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    engine.resize();

    // Theme tint — white canvas in light mode, deep navy in dark mode.
    const DARK_TINT: [number, number, number] = [0.043, 0.071, 0.125];
    const LIGHT_TINT: [number, number, number] = [1, 1, 1];
    const applyTint = () => {
      const dark = document.documentElement.classList.contains("dark-theme");
      engine.setTint(dark ? DARK_TINT : LIGHT_TINT);
    };
    applyTint();
    window.addEventListener("portfolio-theme", applyTint);

    // Hue phase — advances with cursor travel (spec: every 15–25px).
    let huePhase = 0;
    let smoothedSpeed = 0;

    const colorAt = (offset: number): [number, number, number] => {
      const size = PALETTE.length;
      const index =
        (((Math.floor(huePhase) + offset) % size) + size) % size;
      return PALETTE[index] ?? [1.0, 0.09, 0.267];
    };

    /**
     * Multi-ribbon rainbow emitter — 4 micro-splats with hues spaced
     * ~60–90° apart on the wheel, slightly offset spatially.
     */
    const emitRibbon = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      speed: number,
      distancePx: number,
    ) => {
      huePhase += distancePx / 18;
      const boost = Math.min(speed * 5, 1.2);
      const spread = 0.003 + speed * 0.1;
      const magnitude = Math.hypot(dx, dy) || 1;
      const perpX = -dy / magnitude;
      const perpY = dx / magnitude;
      const radiusScale = 1 + boost * 0.9;
      const baseDensity = Math.min(0.42 + speed * 1.6, 0.62);

      for (let i = 0; i < 4; i += 1) {
        const offset = (i - 1.5) * spread;
        engine!.splat(
          x + perpX * offset,
          y + perpY * offset,
          dx * (1 + i * 0.09),
          dy * (1 + i * 0.09),
          colorAt(WHEEL_OFFSETS[i] ?? 0),
          baseDensity * (i % 2 === 0 ? 1 : 0.82),
          radiusScale,
        );
      }
      engine!.setTurbulence(boost);
    };

    // ---- Pointer / touch ribbons ----
    let lastX = 0.5;
    let lastY = 0.5;
    let hasPointer = false;
    let lastMoveTime = performance.now();
    let lastDriftTime = 0;

    const splatFrom = (clientX: number, clientY: number) => {
      const x = clientX / Math.max(window.innerWidth, 1);
      const y = 1 - clientY / Math.max(window.innerHeight, 1);
      const rawDx = x - lastX;
      const rawDy = y - lastY;
      const speed = Math.hypot(rawDx, rawDy);
      const distancePx = speed * Math.max(window.innerWidth, 1);
      lastX = x;
      lastY = y;
      lastMoveTime = performance.now();
      if (!hasPointer) {
        hasPointer = true;
        return;
      }
      if (speed < 0.0008) return;

      smoothedSpeed = smoothedSpeed * 0.82 + speed * 0.18;
      emitRibbon(
        x,
        y,
        rawDx * SPLAT_FORCE,
        rawDy * SPLAT_FORCE,
        speed,
        distancePx,
      );
    };

    // ---- 6-colour radial splash burst on click/tap (spec 3b) ----
    const burst = (clientX: number, clientY: number) => {
      const x = clientX / Math.max(window.innerWidth, 1);
      const y = 1 - clientY / Math.max(window.innerHeight, 1);
      huePhase += 2;
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        engine!.splat(
          x,
          y,
          Math.cos(angle) * 480,
          Math.sin(angle) * 480,
          colorAt(i * 3),
          0.55,
          2.6,
        );
      }
      engine!.splat(x, y, 0, 0, colorAt(0), 0.6, 3.2);
      engine!.setTurbulence(1.15);
    };

    const onMouseMove = (event: MouseEvent) => splatFrom(event.clientX, event.clientY);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) splatFrom(touch.clientX, touch.clientY);
    };
    const onMouseDown = (event: MouseEvent) => burst(event.clientX, event.clientY);
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) burst(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });

    // ---- 2s multi-point rainbow wave on load (spec 3a) ----
    const startTime = performance.now();
    const autoWave = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      if (elapsed >= AUTO_WAVE_DURATION) return;
      const fade = 1 - elapsed / AUTO_WAVE_DURATION;
      huePhase += 1.1;
      for (let p = 0; p < 3; p += 1) {
        const t = elapsed * 1.7 + p * 2.1;
        const x = 0.5 + 0.38 * Math.sin(t * 1.6 + p);
        const y = 0.5 + 0.27 * Math.sin(t * 2.5 + p * 1.7);
        const dx = 260 * Math.cos(t * 1.6 + p);
        const dy = 210 * Math.cos(t * 2.5 + p * 1.7);
        for (let i = 0; i < 2; i += 1) {
          engine!.splat(
            x + (i - 0.5) * 0.012,
            y + (i - 0.5) * 0.008,
            dx * (1 + i * 0.16),
            dy * (1 + i * 0.16),
            colorAt(p * 5 + i * 6),
            0.17 * fade + 0.06,
            1.9,
          );
        }
      }
    };

    // ---- Soft multi-colour edge drifts while idle (spec 3c) ----
    const idleDrift = (now: number) => {
      if (now - lastMoveTime < IDLE_AFTER_MS) return;
      if (now - lastDriftTime < DRIFT_INTERVAL_MS) return;
      lastDriftTime = now;
      huePhase += 0.8;
      for (let i = 0; i < 2; i += 1) {
        // Deterministic pseudo-seeded placement (no Math.random).
        const seed = Math.sin((now * 0.001 + i * 7.31) * 127.1 + 311.7) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const side = (Math.floor(frac * 4) + i) % 4;
        let ex = frac;
        let ey = 0.04;
        let vx = 0;
        let vy = 70;
        if (side === 1) {
          ex = 0.96;
          ey = frac;
          vx = -70;
          vy = 0;
        } else if (side === 2) {
          ex = frac;
          ey = 0.96;
          vx = 0;
          vy = -70;
        } else if (side === 3) {
          ex = 0.04;
          ey = frac;
          vx = 70;
          vy = 0;
        }
        engine!.splat(ex, ey, vx, vy, colorAt(i * 7), 0.15, 2.4);
      }
      engine!.setTurbulence(0.22);
    };

    // ---- RAF loop (pauses when the tab is hidden) ----
    let frame = 0;
    let lastTime = performance.now();
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;
      autoWave(now);
      idleDrift(now);
      huePhase += dt * 0.35;
      smoothedSpeed *= 0.97;
      engine.setTurbulence(Math.min(smoothedSpeed * 5, 1.1));
      engine.step(dt);
      engine.render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        lastTime = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("portfolio-theme", applyTint);
      document.removeEventListener("visibilitychange", onVisibility);
      engine.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ width: "100vw", height: "100dvh" }}
    />
  );
}
