"use client";

import { motion } from "motion/react";
import { skillGroups } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/**
 * SkillsCard — grouped badge clusters per category (skill: grouped
 * badge clusters for Skills).
 */
export default function SkillsCard() {
  return (
    <motion.section
      aria-label="Skills"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.12 }}
      className="grid gap-4"
    >
      {skillGroups.map((group, index) => (
        <motion.div
          key={group.category}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease: EASE_ENTER,
            delay: 0.14 + Math.min(index, 8) * 0.07,
          }}
          className="card-soft p-5 md:p-6"
        >
          <h3 className="text-[15px] font-semibold text-ink">
            {group.category}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {group.skills.map((skill) => (
              <span
                key={skill}
                className="pill-soft hover-lift px-3.5 py-1.5 text-sm text-ink hover:bg-elevated"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </motion.section>
  );
}
