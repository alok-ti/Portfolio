"use client";

import { motion } from "motion/react";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** id referenced by the section's `aria-labelledby`. */
  titleId: string;
}

/**
 * SectionHeading — consistent animated heading for every section.
 *
 * Eyebrow + accent hairline that grows in on scroll, then title and
 * description settling up — one shared motion beat across the page.
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  titleId,
}: SectionHeadingProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: EASE_ENTER }}
    >
      <div className="flex items-center gap-3">
        <p className="metric text-xs uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </p>
        <motion.span
          aria-hidden="true"
          className="h-px w-16 bg-gradient-to-r from-accent to-transparent"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE_ENTER, delay: 0.15 }}
          style={{ originX: 0 }}
        />
      </div>
      <h2
        id={titleId}
        className="mt-3 text-3xl font-semibold tracking-tight text-ink"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
    </motion.header>
  );
}
