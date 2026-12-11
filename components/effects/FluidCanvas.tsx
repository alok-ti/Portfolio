"use client";

import { useEffect, useRef } from "react";
import { createFluidSimulation, type FluidSimulation } from "./fluid-simulation";
import { create2DFallback, type Fallback2D } from "./fluid-fallback";

/**
 * FluidCanvas — full-screen fixed WebGL fluid cursor background
 * (Navier-Stokes dye splats on a pure white page, alpha-blended pastel
 * palette that swirls with pointer velocity and fades in ~2s).
 *
 * Behaviour:
 *  - pointermove / touchmove on window drive velocity + colour splats;
 *  - a subtle scripted auto-swirl plays on load so the effect is
 *    visible before the user moves;
 *  - DPR capped at 2, RAF pauses when the tab is hidden, and the whole
 *    effect is disabled under prefers-reduced-motion;
 *  - Canvas 2D fallback when WebGL is unavailable.
 */

type Engine = FluidSimulation | Fallback2D;

/** Pastel-to-luminous palette: cyan, electric blue, soft violet, pink,
 * coral, mint. */
const PALETTE: Array<[number, number, number]> = [
  [0.13, 0.83, 0.93], // cyan
  [0.23, 0.51, 0.96], // electric blue
  [0.65, 0.55, 0.98], // soft violet
  [0.96, 0.45, 0.71], // pink / magenta
  [0.98, 0.45, 0.45], // coral
  [0.2, 0.83, 0.6], // mint
];

const SPLAT_FORCE = 5200;
const AUTO_SWIRL_DURATION = 1.9;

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

    // DPR cap at 2 + initial sizing.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    engine.resize();

    let colorIndex = 0;
    const nextColor = (): [number, number, number] => {
      colorIndex = (colorIndex + 1) % PALETTE.length;
      return PALETTE[colorIndex] ?? [0.13, 0.83, 0.93];
    };

    // ---- Pointer / touch splats ----
    let lastX = 0.5;
    let lastY = 0.5;
    let hasPointer = false;

    const splatFrom = (clientX: number, clientY: number) => {
      const x = clientX / Math.max(window.innerWidth, 1);
      const y = 1 - clientY / Math.max(window.innerHeight, 1);
      const dx = (x - lastX) * SPLAT_FORCE;
      const dy = (y - lastY) * SPLAT_FORCE;
      const speed = Math.hypot(x - lastX, y - lastY);
      lastX = x;
      lastY = y;
      if (!hasPointer) {
        hasPointer = true;
        return;
      }
      if (speed < 0.001) return;
      const alpha = Math.min(0.16 + speed * 2.2, 0.4);
      engine.splat(x, y, dx, dy, nextColor(), alpha);
    };

    const onMouseMove = (event: MouseEvent) => splatFrom(event.clientX, event.clientY);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) splatFrom(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    // ---- Subtle auto-swirl on load (visible before the user moves) ----
    const startTime = performance.now();
    const autoSwirl = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      if (elapsed >= AUTO_SWIRL_DURATION) return;
      const t = elapsed * 2.1;
      const fade = 1 - elapsed / AUTO_SWIRL_DURATION;
      const x = 0.5 + 0.17 * Math.sin(t * 1.35) * fade;
      const y = 0.52 + 0.13 * Math.sin(t * 2.1 + 1.2) * fade;
      const dx = 260 * Math.cos(t * 1.35) * fade;
      const dy = 200 * Math.cos(t * 2.1 + 1.2) * fade;
      engine.splat(x, y, dx, dy, nextColor(), 0.14 * fade + 0.05);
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
