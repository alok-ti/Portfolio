"use client";

import { motion } from "motion/react";
import { personalInfo } from "@/data/portfolio";
import type { Category } from "@/lib/intents";
import Avatar from "@/components/app/Avatar";
import MeCard from "@/components/cards/MeCard";
import ProjectsCard from "@/components/cards/ProjectsCard";
import SkillsCard from "@/components/cards/SkillsCard";
import FunCard from "@/components/cards/FunCard";
import ContactCard from "@/components/cards/ContactCard";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface ActiveViewProps {
  category: Category;
  reply: string;
}

const CARDS: Record<Category, () => React.JSX.Element> = {
  me: MeCard,
  projects: ProjectsCard,
  skills: SkillsCard,
  fun: FunCard,
  contact: ContactCard,
};

/**
 * ActiveView — the detail state (skill: hero collapses into a compact
 * sticky identity bar, response streams in above a rich modular card).
 * The container scrolls internally; the bottom dock stays pinned.
 */
export default function ActiveView({ category, reply }: ActiveViewProps) {
  const Card = CARDS[category];

  return (
    <motion.div
      key={category}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: EASE_ENTER }}
      className="h-full overflow-y-auto px-5 pb-8 md:px-8"
    >
      <div className="mx-auto w-full max-w-3xl">
        {/* Compact identity bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_ENTER }}
          className="flex items-center gap-3 py-4"
        >
          <Avatar size={44} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {personalInfo.name}
            </p>
            <p className="truncate text-xs text-muted">
              {personalInfo.roleHeadline}
            </p>
          </div>
        </motion.div>

        {/* Conversational reply line */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_ENTER, delay: 0.08 }}
          className="mb-4 text-[15px] leading-relaxed text-muted"
        >
          {reply}
        </motion.p>

        {/* Rich modular card */}
        <Card />
      </div>
    </motion.div>
  );
}
