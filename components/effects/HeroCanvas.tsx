"use client";

import { useEffect, useRef } from "react";

/**
 * HeroCanvas — CGI centerpiece for the hero (Hero motion layer).
 *
 * A hand-projected 3D wireframe icosahedron — vertices and edges drawn on
 * a 2D canvas with perspective division (the "depth without 3D" projection
 * technique) — rotating slowly and leaning toward the cursor (parallax),
 * over a low-density constellation texture. The subject itself moves and
 * reacts; glow/particles stay texture, exactly as the motion skills direct.
 *
 * Performance contract (web-quality skills): one RAF loop, DPR capped,
 * IntersectionObserver + visibilitychange pause, prefers-reduced-motion
 * renders a single static frame.
 */

/* Icosahedron geometry — golden-ratio construction. */
const PHI = (1 + Math.sqrt(5)) / 2;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const VERTICES: Vec3[] = [
  { x: -1, y: PHI, z: 0 },
  { x: 1, y: PHI, z: 0 },
  { x: -1, y: -PHI, z: 0 },
  { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI },
  { x: 0, y: 1, z: PHI },
  { x: 0, y: -1, z: -PHI },
  { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 },
  { x: PHI, y: 0, z: 1 },
  { x: -PHI, y: 0, z: -1 },
  { x: -PHI, y: 0, z: 1 },
];

const EDGES: Array<[number, number]> = [
  [0, 1], [0, 5], [0, 7], [0, 10], [0, 11], [1, 5], [1, 7], [1, 8], [1, 9],
  [2, 3], [2, 4], [2, 6], [2, 10], [2, 11], [3, 4], [3, 6], [3, 8], [3, 9],
  [4, 5], [4, 9], [4, 11], [5, 9], [5, 11], [6, 7], [6, 8], [6, 10],
  [7, 8], [7, 10], [8, 9], [10, 11],
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

const PARTICLE_COUNT = 42;
const LINK_DISTANCE = 120;

function buildParticles(width: number, height: number): Particle[] {
  /* Deterministic positions (seeded) so first paint is stable. */
  const particles: Particle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const a = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const b = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const c = Math.sin(i * 419.2 + 371.9) * 43758.5453;
    const d = Math.sin(i * 113.5 + 271.8) * 43758.5453;
    particles.push({
      x: (a - Math.floor(a)) * width,
      y: (b - Math.floor(b)) * height,
      vx: ((c - Math.floor(c)) - 0.5) * 0.22,
      vy: ((d - Math.floor(d)) - 0.5) * 0.22,
      r: 0.8 + (a - Math.floor(a)) * 1.3,
    });
  }
  return particles;
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = buildParticles(width, height);
    };
    resize();

    /* Cursor lean — parallax target, eased each frame. */
    let targetTiltX = 0;
    let targetTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetTiltX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.6;
      targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.9;
    };
    const handlePointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    let angleX = 0.35;
    let angleY = 0.15;
    let frame = 0;
    let running = false;
    let inView = true;

    const draw = () => {
      context.clearRect(0, 0, width, height);

      /* ---- Texture layer: constellation ---- */
      for (const particle of particles) {
        if (!reduceMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -10) particle.x = width + 10;
          if (particle.x > width + 10) particle.x = -10;
          if (particle.y < -10) particle.y = height + 10;
          if (particle.y > height + 10) particle.y = -10;
        }
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        context.fillStyle = "rgba(100, 255, 218, 0.24)";
        context.fill();
      }
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const pa = particles[i];
          const pb = particles[j];
          if (!pa || !pb) continue;
          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < LINK_DISTANCE) {
            context.beginPath();
            context.moveTo(pa.x, pa.y);
            context.lineTo(pb.x, pb.y);
            context.strokeStyle = `rgba(100, 255, 218, ${
              0.1 * (1 - distance / LINK_DISTANCE)
            })`;
            context.lineWidth = 1;
            context.stroke();
          }
        }
      }

      /* ---- Hero layer: projected 3D wireframe icosahedron ---- */
      if (!reduceMotion) {
        angleX += 0.0032;
        angleY += 0.0051;
        tiltX += (targetTiltX - tiltX) * 0.045;
        tiltY += (targetTiltY - tiltY) * 0.045;
      }

      const cx = width * 0.5;
      const cy = height * 0.46;
      const scale = Math.min(width, height) * 0.17;
      const fov = 3.2;

      const project = (vertex: Vec3): { x: number; y: number; depth: number } => {
        /* Rotate around X then Y (+ cursor lean). */
        const cosX = Math.cos(angleX + tiltX);
        const sinX = Math.sin(angleX + tiltX);
        const cosY = Math.cos(angleY + tiltY);
        const sinY = Math.sin(angleY + tiltY);

        const y1 = vertex.y * cosX - vertex.z * sinX;
        const z1 = vertex.y * sinX + vertex.z * cosX;
        const x2 = vertex.x * cosY + z1 * sinY;
        const z2 = -vertex.x * sinY + z1 * cosY;

        const perspective = fov / (fov + z2);
        return {
          x: cx + x2 * scale * perspective,
          y: cy + y1 * scale * perspective,
          depth: perspective,
        };
      };

      const projected = VERTICES.map(project);

      for (const [a, b] of EDGES) {
        const pa = projected[a];
        const pb = projected[b];
        if (!pa || !pb) continue;
        const depth = (pa.depth + pb.depth) / 2;
        context.beginPath();
        context.moveTo(pa.x, pa.y);
        context.lineTo(pb.x, pb.y);
        context.strokeStyle = `rgba(100, 255, 218, ${0.16 + depth * 0.35})`;
        context.lineWidth = 0.6 + depth * 1.1;
        context.stroke();
      }

      for (const point of projected) {
        const radius = 1.4 + point.depth * 2.6;
        /* Soft radial glow vertex (radial gradients created untransformed). */
        const glow = context.createRadialGradient(
          point.x,
          point.y,
          0,
          point.x,
          point.y,
          radius * 4,
        );
        glow.addColorStop(0, `rgba(125, 230, 205, ${0.32 * point.depth})`);
        glow.addColorStop(1, "rgba(125, 230, 205, 0)");
        context.beginPath();
        context.arc(point.x, point.y, radius * 4, 0, Math.PI * 2);
        context.fillStyle = glow;
        context.fill();

        context.beginPath();
        context.arc(point.x, point.y, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(170, 240, 220, ${0.45 + point.depth * 0.5})`;
        context.fill();
      }
    };

    const loop = () => {
      if (!running) return;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion || !inView || document.hidden) return;
      running = true;
      loop();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    canvas.addEventListener("pointerleave", handlePointerLeave);

    /* Static first frame (and the only frame under reduced motion). */
    draw();
    start();

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
