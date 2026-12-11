"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { personalInfo } from "@/data/portfolio";
import Avatar from "@/components/app/Avatar";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/** Headline rotator — cycles every 3.2s (spec). */
const ROLES = [
  "AI/ML Engineer",
  "LLM Systems Builder",
  "Applied AI Engineer",
  "Deep Learning Dev",
];
const ROTATE_INTERVAL = 3200;

/** Split the tagline so the final "ship." gets the glow treatment. */
function splitTagline(tagline: string): { prefix: string; glowWord: string | null } {
  const match = /^(.*?)(ship\.?)$/i.exec(tagline.trim());
  if (match && typeof match[1] === "string" && typeof match[2] === "string") {
    return { prefix: match[1], glowWord: match[2] };
  }
  return { prefix: tagline, glowWord: null };
}

/**
 * HeroLanding — center identity stack with the choreographed blur-reveal
 * entrance (100ms stagger, spring easing, <900ms total):
 *   a) greeting fades up from translateY(14px) + blur(6px);
 *   b) headline reveals with a masked slide-up + blur-to-crisp;
 *   c) tagline fades in softly right after.
 *
 * Micro-interactions: 👋 two-beat wave (load + hover re-trigger),
 * name underline sweep on hover, specular shimmer + 3.2s blur-morph
 * rotator on the role headline (paused on hover), and a soft glow on
 * "ship.". All motion respects prefers-reduced-motion.
 */
export default function HeroLanding() {
  const reduced = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [rotatorPaused, setRotatorPaused] = useState(false);
  const [waveKey, setWaveKey] = useState(0);
  const [waveOn, setWaveOn] = useState(false);

  // Headline rotator — 3.2s cadence, paused on hover / reduced motion.
  useEffect(() => {
    if (reduced || rotatorPaused) return;
    const id = window.setInterval(() => {
      setRoleIndex((index) => (index + 1) % ROLES.length);
    }, ROTATE_INTERVAL);
    return () => window.clearInterval(id);
  }, [reduced, rotatorPaused]);

  // 👋 wave once the entrance has settled, then on every hover.
  useEffect(() => {
    if (reduced) return;
    const id = window.setTimeout(() => setWaveOn(true), 850);
    return () => window.clearTimeout(id);
  }, [reduced]);

  const replayWave = () => {
    if (reduced) return;
    setWaveKey((key) => key + 1);
    setWaveOn(true);
  };

  const { prefix, glowWord } = splitTagline(personalInfo.heroTagline);
  const activeRole = ROLES[roleIndex] ?? personalInfo.roleHeadline;

  return (
    <motion.div
      key="hero"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24, scale: 0.97 }}
      transition={{ duration: 0.5, ease: EASE_ENTER }}
      className="relative flex h-full flex-col items-center justify-center px-6 pb-4 text-center"
    >
      {/* Soft radial white halo — keeps hero text crisp over the fluid */}
      <div aria-hidden="true" className="clarity-halo" />
      {/* a) Greeting — fade up from translateY(14px) + blur(6px) */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.55, ease: EASE_ENTER }}
        onMouseEnter={replayWave}
        className="text-lg font-medium text-muted md:text-xl"
      >
        Hey, I&apos;m{" "}
        <span className="name-sweep font-semibold text-ink">
          {personalInfo.name}
        </span>{" "}
        <span
          key={waveKey}
          className={`wave ${waveOn ? "wave-animate" : ""}`}
          aria-hidden="true"
          onMouseEnter={replayWave}
        >
          👋
        </span>
      </motion.p>

      {/* b) Headline — masked slide-up + blur-to-crisp (entrance), then
          shimmer + blur-morph rotator (loop). Fixed height = zero jump. */}
      <div
        className="mt-2 overflow-hidden"
        onMouseEnter={() => setRotatorPaused(true)}
        onMouseLeave={() => setRotatorPaused(false)}
      >
        <motion.div
          initial={reduced ? false : { y: "55%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.62, ease: EASE_ENTER, delay: 0.1 }}
          className="headline-block relative h-[1.16em] min-w-full text-[clamp(1.85rem,6.6vw,4.5rem)] font-bold leading-[1.16] tracking-[-0.03em]"
        >
          <h1 className="sr-only">{personalInfo.roleHeadline}</h1>
          <AnimatePresence initial={false}>
            <motion.span
              key={activeRole}
              aria-hidden="true"
              initial={
                reduced
                  ? false
                  : { y: "70%", opacity: 0, filter: "blur(7px)" }
              }
              animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
              exit={{ y: "-70%", opacity: 0, filter: "blur(7px)" }}
              transition={{ duration: 0.5, ease: EASE_ENTER }}
              className="shimmer-text absolute inset-0 flex items-center justify-center whitespace-nowrap"
            >
              {activeRole}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* c) Tagline — soft fade, with a glow reveal on "ship." */}
      <motion.p
        initial={reduced ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.55, ease: EASE_ENTER, delay: 0.2 }}
        className="mt-3 max-w-md text-base text-muted md:text-lg"
      >
        {prefix}
        {glowWord ? <span className="ship-glow">{glowWord}</span> : null}
      </motion.p>

      {/* Avatar — gentle float, last in the entrance cascade */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE_ENTER, delay: 0.3 }}
        className="avatar-float mt-8"
      >
        <Avatar size={180} />
      </motion.div>
    </motion.div>
  );
}
