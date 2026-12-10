"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * SpotlightCard — dark surface card with a cursor-following radial spotlight
 * and a subtle 3D tilt (the card physically leans toward the cursor).
 *
 * Mouse coordinates are tracked as motion values (no re-renders). The
 * spotlight renders the exact spec gradient —
 * `radial-gradient(400px circle at var(--x) var(--y), rgba(99,102,241,0.12), transparent 80%)`
 * over the #111113 surface with a 1px hairline border — while a gentle
 * rotateX/rotateY spring (max ~4°, transform-only) gives a CGI depth cue.
 * Reduced motion disables the tilt.
 */
export function SpotlightCard({ children, className = "" }: SpotlightCardProps) {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);
  const tiltInputX = useMotionValue(0);
  const tiltInputY = useMotionValue(0);
  const rotateX = useSpring(tiltInputX, {
    stiffness: 160,
    damping: 16,
    mass: 0.4,
  });
  const rotateY = useSpring(tiltInputY, {
    stiffness: 160,
    damping: 16,
    mass: 0.4,
  });
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  const spotlight = useMotionTemplate`radial-gradient(400px circle at ${x}px ${y}px, rgba(99, 102, 241, 0.12), transparent 80%)`;

  return (
    <motion.div
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const relativeX = event.clientX - rect.left;
        const relativeY = event.clientY - rect.top;
        x.set(relativeX);
        y.set(relativeY);
        if (!reduceMotionRef.current) {
          tiltInputX.set(-(relativeY / rect.height - 0.5) * 8);
          tiltInputY.set((relativeX / rect.width - 0.5) * 8);
        }
      }}
      onMouseLeave={() => {
        x.set(-500);
        y.set(-500);
        tiltInputX.set(0);
        tiltInputY.set(0);
      }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111113] ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
