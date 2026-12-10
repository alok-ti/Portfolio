"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

import { experience } from "@/data/portfolio";

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;
const EASE_ENTER = [0.22, 1, 0.36, 1] as const;
const STAGGER = 0.06;

/**
 * ExperienceTimeline — scroll-linked vertical journey timeline.
 *
 * `useScroll` tracks the section and `useTransform` drives a glowing indigo
 * gradient progress beam (`scaleY`, origin top) along the vertical track,
 * with the beam glow fading in as it starts. Milestone nodes illuminate
 * (opacity + scale, GPU-only) as each entry enters the viewport.
 */
export default function ExperienceTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "end 0.55"],
  });

  /* GPU-only: scaleY on the beam, opacity on its glow. */
  const beamScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const beamGlow = useTransform(scrollYProgress, [0, 0.12], [0.35, 1]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-title"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
    >
      {/* Section header */}
      <p className="metric text-xs uppercase tracking-[0.18em] text-accent">
        Experience &amp; Journey
      </p>
      <h2
        id="experience-title"
        className="mt-3 text-3xl font-semibold tracking-tight text-ink"
      >
        Experience &amp; Journey
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
        Roles and internships where engineering decisions shipped measurable
        outcomes.
      </p>

      {/* Timeline track + scroll-linked beam */}
      <div className="relative mt-14">
        {/* Static base track */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-[19px] top-2 w-px bg-hairline"
        />
        {/* Glowing indigo progress beam */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-[18px] top-2 w-[3px]"
        >
          <motion.div
            style={{ scaleY: beamScaleY, opacity: beamGlow }}
            className="h-full w-full origin-top"
          >
            <div className="absolute -inset-x-2 inset-y-0 rounded-full bg-accent/30 blur-[6px]" />
            <div className="h-full w-full rounded-full bg-gradient-to-b from-accent via-[#818CF8] to-accent shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
          </motion.div>
        </div>

        {/* Milestone entries */}
        <ol className="space-y-10">
          {experience.map((item, itemIndex) => (
            <motion.li
              key={item.id}
              className="relative pl-12"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.6,
                ease: EASE_ENTER,
                delay: Math.min(itemIndex, 7) * STAGGER,
              }}
            >
              {/* Milestone node — illuminates as it enters view */}
              <motion.div
                aria-hidden="true"
                className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center"
                initial={{ opacity: 0.4, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={SPRING}
              >
                <div className="absolute inset-0 rounded-full bg-accent/25 blur-[6px]" />
                <div className="relative h-3.5 w-3.5 rounded-full border border-accent/50 bg-accent shadow-[0_0_10px_rgba(99,102,241,0.6)]" />
              </motion.div>

              {/* Milestone card */}
              <div className="rounded-[12px] border border-hairline bg-surface p-6 transition-colors duration-[300ms] ease-ui hover:border-hairline-hover">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="metric rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent">
                    {item.employmentType}
                  </span>
                  <span className="metric rounded-full border border-hairline px-2.5 py-1 text-[11px] text-muted">
                    {item.period}
                  </span>
                  <span className="metric text-[11px] text-muted">
                    {item.location}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink">
                  {item.role}
                </h3>
                <p className="text-sm font-medium text-accent">{item.company}</p>
                <ul className="mt-4 space-y-2">
                  {item.highlights.map((highlight, highlightIndex) => (
                    <li
                      key={`${item.id}-highlight-${highlightIndex}`}
                      className="flex gap-2.5 text-sm leading-relaxed text-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent"
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
