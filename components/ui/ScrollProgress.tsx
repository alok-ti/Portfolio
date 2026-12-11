"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * ScrollProgress — thin gradient reading bar pinned to the top edge.
 *
 * `useScroll` maps page progress to `scaleX` through a spring, keeping the
 * motion GPU-only (transform/opacity contract).
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    mass: 0.4,
  });

  return (
    <motion.div aria-hidden="true" className="scroll-progress" style={{ scaleX }} />
  );
}
