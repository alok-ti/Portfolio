"use client";

import { motion } from "motion/react";
import { personalInfo } from "@/data/portfolio";
import Avatar from "@/components/app/Avatar";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

const GREETING_STAGGER = 0.07;

/**
 * HeroLanding — center identity stack (skill: hero landing state).
 * Greeting line → bold oversized role headline → hero memoji with a
 * soft floating motion. The prompt bar + category pills live in the
 * shared bottom dock so nothing jumps between states.
 */
export default function HeroLanding() {
  return (
    <motion.div
      key="hero"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24, scale: 0.97 }}
      transition={{ duration: 0.5, ease: EASE_ENTER }}
      className="flex h-full flex-col items-center justify-center px-6 pb-4 text-center"
    >
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_ENTER, delay: 0.05 }}
        className="text-lg font-medium text-muted md:text-xl"
      >
        Hey, I&apos;m{" "}
        <span className="font-semibold text-ink">{personalInfo.name}</span> 👋
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.55,
          ease: EASE_ENTER,
          delay: 0.05 + GREETING_STAGGER,
        }}
        className="mt-2 text-[clamp(2.25rem,7vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink"
      >
        {personalInfo.roleHeadline}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.45,
          ease: EASE_ENTER,
          delay: 0.05 + GREETING_STAGGER * 2,
        }}
        className="mt-3 max-w-md text-base text-muted md:text-lg"
      >
        {personalInfo.heroTagline}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.6,
          ease: EASE_ENTER,
          delay: 0.18,
        }}
        className="avatar-float mt-8"
      >
        <Avatar size={180} />
      </motion.div>
    </motion.div>
  );
}
