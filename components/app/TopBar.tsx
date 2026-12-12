"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Eye } from "lucide-react";
import { personalInfo } from "@/data/portfolio";
import ThemeToggle from "./ThemeToggle";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface TopBarProps {
  onHome: () => void;
}

/**
 * TopBar — minimal brand mark (left) + status pill, visit counter and
 * theme toggle (right). No multi-link menus (skill: single-screen calm).
 */
export default function TopBar({ onHome }: TopBarProps) {
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    let count = 1;
    try {
      count = Number(localStorage.getItem("portfolio-visits") ?? "0") + 1;
      localStorage.setItem("portfolio-visits", String(count));
    } catch {
      // localStorage unavailable — counter simply stays hidden.
    }
    setVisits(count);
  }, []);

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
        className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-glass text-sm font-semibold text-ink backdrop-blur-[16px] transition-colors duration-micro hover:border-hairline-hover hover:bg-glass-hover"
      >
        {personalInfo.name
          .split(" ")
          .map((part) => part[0] ?? "")
          .join("")
          .toUpperCase()
          .slice(0, 2)}
      </button>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-glass px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur-[16px]">
          <span
            aria-hidden="true"
            className="sonar-dot h-2 w-2 rounded-full bg-emerald-500"
          />
          {personalInfo.availabilityStatus}
          {visits !== null ? (
            <span className="inline-flex items-center gap-1 border-l border-hairline pl-2 text-[11px] text-muted">
              <Eye size={11} aria-hidden="true" />
              {visits}
            </span>
          ) : null}
        </span>
        <ThemeToggle />
      </div>
    </motion.header>
  );
}
