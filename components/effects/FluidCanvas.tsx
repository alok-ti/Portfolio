"use client";

import { useEffect, useRef } from "react";
import { createFluidSimulation, type FluidSimulation } from "./fluid-simulation";
import { create2DFallback, type Fallback2D } from "./fluid-fallback";

/**
 * FluidCanvas — high-density multi-colour fluid cursor background.
 *
 * Every gesture paints a 2–3 hue "ribbon" (adjacent + complementary
 * palette colours at slight offsets) so a single swipe becomes a vivid
 * holographic swirl on pure white. Hue phase drifts with time, direction
 * and speed; fast moves widen and brighten the splashes and strengthen
 * vorticity confinement. Clicks/taps bloom; page load plays a lush
 * auto-swirl. DPR capped at 2, pauses when hidden, disabled under
 * prefers-reduced-motion, Canvas 2D fallback without WebGL.
 */

type Engine = FluidSimulation | Fallback2D;

/** 12-colour iridescent aurora palette (spec). */
const PALETTE: Array<[number, number, number]> = [
  [0.024, 0.714, 0.831], // Electric Cyan #06B6D4
  [0.145, 0.388, 0.922], // Cobalt Blue #2563EB
  [0.31, 0.275, 0.898], // Royal Indigo #4F46E5
  [0.486, 0.227, 0.929], // Ultraviolet #7C3AED
  [0.753, 0.149, 0.827], // Orchid Purple #C026D3
  [0.925, 0.286, 0.6], // Hot Magenta #EC4899
  [0.984, 0.447, 0.522], // Coral Rose #FB7185
  [0.976, 0.451, 0.086], // Sunset Tangerine #F97316
  [0.961, 0.62, 0.043], // Golden Amber #F59E0B
  [0.518, 0.8, 0.086], // Acid Lime #84CC16
  [0.063, 0.725, 0.506], // Neon Mint #10B981
  [0.078, 0.722, 0.651], // Turquoise Teal #14B8A6
];

const SPLAT_FORCE = 5200;
const AUTO_SWIRL_DURATION = 2.2;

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

    // Hue phase — advances with time, direction and speed (spec 2c).
    let huePhase = 0;
    let smoothedSpeed = 0;

    const paletteColor = (offset: number): [number, number, number] => {
      const index = ((Math.floor(huePhase) + offset) % PALETTE.length + PALETTE.length) % PALETTE.length;
      return PALETTE[index] ?? [0.024, 0.714, 0.831];
    };

    /**
     * Multi-hue ribbon — 3 slightly offset micro-splats with adjacent
     * and complementary hues so one swipe paints a holographic swirl.
     */
    const emitRibbon = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      speed: number,
    ) => {
      const boost = Math.min(speed * 5, 1.2);
      const spread = 0.003 + speed * 0.1;
      const magnitude = Math.hypot(dx, dy) || 1;
      const perpX = -dy / magnitude;
      const perpY = dx / magnitude;
      const radiusScale = 1 + boost * 0.9;
      const baseAlpha = Math.min(0.3 + speed * 1.8, 0.52);

      for (let i = 0; i < 3; i += 1) {
        // hue offsets: 0 = base, +1 = adjacent, +6 = complementary.
        const hueOffset = i === 0 ? 0 : i === 1 ? 1 : 6;
        const offset = (i - 1) * spread;
        engine!.splat(
          x + perpX * offset,
          y + perpY * offset,
          dx * (1 + i * 0.12),
          dy * (1 + i * 0.12),
          paletteColor(hueOffset),
          baseAlpha * (i === 0 ? 1 : 0.62),
          radiusScale,
        );
      }

      // Faster gestures: wider, brighter splash + stronger curl (spec 2c).
      engine!.setTurbulence(boost);
    };

    // ---- Pointer / touch ribbons ----
    let lastX = 0.5;
    let lastY = 0.5;
    let hasPointer = false;

    const splatFrom = (clientX: number, clientY: number) => {
      const x = clientX / Math.max(window.innerWidth, 1);
      const y = 1 - clientY / Math.max(window.innerHeight, 1);
      const rawDx = x - lastX;
      const rawDy = y - lastY;
      const speed = Math.hypot(rawDx, rawDy);
      lastX = x;
      lastY = y;
      if (!hasPointer) {
        hasPointer = true;
        return;
      }
      if (speed < 0.0008) return;

      const dx = rawDx * SPLAT_FORCE;
      const dy = rawDy * SPLAT_FORCE;

      // Hue phase: time drift + direction + speed.
      const angle = Math.atan2(rawDy, rawDx);
      huePhase += 0.55 + speed * 6 + (angle + Math.PI) * 0.25;
      smoothedSpeed = smoothedSpeed * 0.82 + speed * 0.18;

      emitRibbon(x, y, dx, dy, speed);
    };

    // ---- Click / tap bloom (spec 3a) ----
    const bloom = (clientX: number, clientY: number) => {
      const x = clientX / Math.max(window.innerWidth, 1);
      const y = 1 - clientY / Math.max(window.innerHeight, 1);
      huePhase += 3.5;
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        engine!.splat(
          x,
          y,
          Math.cos(angle) * 460,
          Math.sin(angle) * 460,
          paletteColor(i * 2),
          0.5,
          2.4,
        );
      }
      engine!.splat(x, y, 0, 0, paletteColor(0), 0.55, 3);
      engine!.setTurbulence(1.1);
    };

    const onMouseMove = (event: MouseEvent) => splatFrom(event.clientX, event.clientY);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) splatFrom(touch.clientX, touch.clientY);
    };
    const onMouseDown = (event: MouseEvent) => bloom(event.clientX, event.clientY);
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) bloom(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });

    // ---- Lush multi-colour auto-swirl on load (spec 3b) ----
    const startTime = performance.now();
    const autoSwirl = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      if (elapsed >= AUTO_SWIRL_DURATION) return;
      const t = elapsed * 2.2;
      const fade = 1 - elapsed / AUTO_SWIRL_DURATION;
      const x = 0.5 + 0.19 * Math.sin(t * 1.3) * fade;
      const y = 0.52 + 0.15 * Math.sin(t * 2 + 1.2) * fade;
      const dx = 320 * Math.cos(t * 1.3) * fade;
      const dy = 250 * Math.cos(t * 2 + 1.2) * fade;
      huePhase += 0.9;
      for (let i = 0; i < 3; i += 1) {
        engine!.splat(
          x + (i - 1) * 0.008,
          y + (i - 1) * 0.006,
          dx * (1 + i * 0.14),
          dy * (1 + i * 0.14),
          paletteColor(i * 2),
          0.19 * fade + 0.07,
          1.7,
        );
      }
    };

    // ---- RAF loop (pauses when the tab is hidden) ----
    let frame = 0;
    let lastTime = performance.now();
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;
      autoSwirl(now);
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
