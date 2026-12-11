"use client";

import { motion } from "motion/react";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface SectionHeadingProps {
  /** Section number shown in mono accent, e.g. "01". */
  number: string;
  title: string;
  description?: string;
  /** id referenced by the section's `aria-labelledby`. */
  titleId: string;
}

/**
 * SectionHeading — numbered editorial heading (award-portfolio style).
 *
 * Centered `01. Title` with hairline rules growing outward on scroll,
 * optional centered description — one shared motion beat across the page.
 */
export default function SectionHeading({
  number,
  title,
  description,
  titleId,
}: SectionHeadingProps) {
  return (
    <motion.header
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: EASE_ENTER }}
    >
      <div className="flex items-center gap-4">
        <motion.span
          aria-hidden="true"
          className="h-px flex-1 bg-hairline-hover"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE_ENTER, delay: 0.1 }}
          style={{ originX: 1 }}
        />
        <h2
          id={titleId}
          className="flex shrink-0 items-center gap-2.5 text-2xl font-bold tracking-tight text-ink md:text-3xl"
        >
          <span className="font-mono text-xl text-accent md:text-2xl">
            {number}.
          </span>
          {title}
        </h2>
        <motion.span
          aria-hidden="true"
          className="h-px flex-1 bg-hairline-hover"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE_ENTER, delay: 0.1 }}
          style={{ originX: 0 }}
        />
      </div>
      {description ? (
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
    </motion.header>
  );
}
