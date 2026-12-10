"use client";

import type { ComponentType } from "react";
import { motion } from "motion/react";
import {
  Box,
  Braces,
  Code,
  Cloud,
  Cpu,
  Database,
  Layers,
  Package,
  Puzzle,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";

import { skillGroups, type SkillCategory } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;
const STAGGER = 0.06;

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** Group header icons — same vocabulary as the hero tech marquee. */
const CATEGORY_ICONS: Record<SkillCategory, IconType> = {
  Languages: Code,
  "Frontend & UI": Layers,
  "Backend & Databases": Database,
  "Cloud & DevOps": Cloud,
};

/** Small tactile icons on each pill, cycled deterministically by index. */
const PILL_ICONS: readonly IconType[] = [
  Braces,
  Cpu,
  Box,
  Puzzle,
  Zap,
  Wrench,
  Package,
  Sparkles,
];

/**
 * SkillsSection — categorized technical arsenal.
 *
 * The four skill groups render inside a clean 2x2 bento grid. Every skill
 * is a tactile pill with an icon, monospace label, and a subtle hover
 * lift + border highlight. Deliberately no percentage bars or star
 * ratings — the stack speaks for itself.
 */
export default function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
    >
      {/* Section header */}
      <p className="metric text-xs uppercase tracking-[0.18em] text-accent">
        Skills
      </p>
      <h2
        id="skills-title"
        className="mt-3 text-3xl font-semibold tracking-tight text-ink"
      >
        Technical Arsenal
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
        The categorized stack I reach for when building production systems.
      </p>

      {/* 2x2 bento grid of skill groups */}
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {skillGroups.map((group, groupIndex) => {
          const CategoryIcon = CATEGORY_ICONS[group.category];
          return (
            <motion.li
              key={group.category}
              className="rounded-[12px] border border-hairline bg-surface p-6 transition-colors duration-[300ms] ease-ui hover:border-hairline-hover"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                ease: EASE_ENTER,
                delay: Math.min(groupIndex, 7) * STAGGER,
              }}
            >
              {/* Group header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-accent/30 bg-accent/10"
                  >
                    <CategoryIcon
                      className="h-4 w-4 text-accent"
                      aria-hidden={true}
                    />
                  </span>
                  <h3 className="text-sm font-semibold text-ink">
                    {group.category}
                  </h3>
                </div>
                <span className="metric text-[11px] text-muted">
                  {group.skills.length} skills
                </span>
              </div>

              {/* Tactile skill pills — icon + monospace label */}
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill, skillIndex) => {
                  const PillIcon =
                    PILL_ICONS[skillIndex % PILL_ICONS.length] ?? Braces;
                  return (
                    <li
                      key={`${group.category}-${skillIndex}`}
                      className="metric inline-flex items-center gap-1.5 rounded-full border border-hairline bg-elevated/60 px-3.5 py-2 text-xs text-ink/85 transition-all duration-[300ms] ease-ui hover:-translate-y-0.5 hover:border-accent/40 hover:bg-elevated hover:text-ink"
                    >
                      <PillIcon
                        className="h-3.5 w-3.5 text-accent/80"
                        aria-hidden={true}
                      />
                      {skill}
                    </li>
                  );
                })}
              </ul>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
