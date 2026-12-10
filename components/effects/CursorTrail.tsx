"use client";

import { useEffect, useRef } from "react";

/**
 * CursorTrail — subtle VFX: a short glowing trail that follows the pointer.
 *
 * Support/texture layer only: few dots, soft radial glow, throttled to one
 * RAF loop. Desktop (fine pointers) only, disabled under reduced motion,
 * paused when the tab is hidden. Never intercepts input.
 */

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

const MAX_POINTS = 9;

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    /* Fine-pointer devices only (no trail on touch). */
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reduceMotion) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const points: TrailPoint[] = [];
    let pointerX = -100;
    let pointerY = -100;
    let frame = 0;
    let running = false;

    const handlePointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      points.push({ x: pointerX, y: pointerY, life: 1 });
      if (points.length > MAX_POINTS) points.shift();

      for (let i = 0; i < points.length; i += 1) {
        const point = points[i];
        if (!point) continue;
        point.life *= 0.82;
        const radius = 3 + i * 1.7;
        const alpha = point.life * (i / points.length) * 0.32;
        if (alpha < 0.004) continue;

        const glow = context.createRadialGradient(
          point.x,
          point.y,
          0,
          point.x,
          point.y,
          radius * 3.2,
        );
        glow.addColorStop(0, `rgba(129, 140, 248, ${alpha})`);
        glow.addColorStop(1, "rgba(129, 140, 248, 0)");
        context.beginPath();
        context.arc(point.x, point.y, radius * 3.2, 0, Math.PI * 2);
        context.fillStyle = glow;
        context.fill();
      }

      while (points.length > 0 && (points[0]?.life ?? 0) < 0.02) {
        points.shift();
      }
    };

    const loop = () => {
      if (!running) return;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      loop();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("visibilitychange", handleVisibility);
    start();

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full"
    />
  );
}
