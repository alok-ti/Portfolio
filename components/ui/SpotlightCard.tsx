"use client";

import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import type { ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * SpotlightCard — dark surface card with a cursor-following radial spotlight.
 *
 * Mouse coordinates are tracked as motion values (no re-renders) and rendered
 * as the exact spotlight gradient from the design spec:
 * `radial-gradient(400px circle at var(--x) var(--y), rgba(99,102,241,0.12), transparent 80%)`
 * over the #111113 surface with a 1px hairline border.
 */
export function SpotlightCard({ children, className = "" }: SpotlightCardProps) {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);

  const spotlight = useMotionTemplate`radial-gradient(400px circle at ${x}px ${y}px, rgba(99, 102, 241, 0.12), transparent 80%)`;

  return (
    <div
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - rect.left);
        y.set(event.clientY - rect.top);
      }}
      onMouseLeave={() => {
        x.set(-500);
        y.set(-500);
      }}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111113] ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
