"use client";

import { motion } from "motion/react";
import { personalInfo } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface TopBarProps {
  onHome: () => void;
}

/**
 * TopBar — minimal brand mark (left) + single status pill (right).
 * No multi-link menus (skill: single-screen calm).
 */
export default function TopBar({ onHome }: TopBarProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_ENTER }}
      className="flex shrink-0 items-center justify-between px-5 py-4 md:px-8"
    >
      <button
        type="button"
        onClick={onHome}
        aria-label="Back to home"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-white/[0.82] text-sm font-semibold text-ink backdrop-blur-[16px] transition-colors duration-micro hover:border-hairline-hover hover:bg-white/90"
      >
        {personalInfo.name
          .split(" ")
          .map((part) => part[0] ?? "")
          .join("")
          .toUpperCase()
          .slice(0, 2)}
      </button>

      <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white/[0.82] px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur-[16px]">
        <span
          aria-hidden="true"
          className="sonar-dot h-2 w-2 rounded-full bg-emerald-500"
        />
        {personalInfo.availabilityStatus}
      </span>
    </motion.header>
  );
}
