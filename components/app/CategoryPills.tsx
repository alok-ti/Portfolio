"use client";

import { motion } from "motion/react";
import { FolderOpen, Gamepad2, Layers, Mail, User } from "lucide-react";
import type { Category } from "@/lib/intents";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

const CATEGORIES: Array<{
  id: Category;
  label: string;
  Icon: typeof User;
}> = [
  { id: "me", label: "Me", Icon: User },
  { id: "projects", label: "Projects", Icon: FolderOpen },
  { id: "skills", label: "Skills", Icon: Layers },
  { id: "fun", label: "Fun", Icon: Gamepad2 },
  { id: "contact", label: "Contact", Icon: Mail },
];

interface CategoryPillsProps {
  active: Category | null;
  onSelect: (category: Category) => void;
}

/**
 * CategoryPills — the five quick-action triggers (skill: pill row with
 * distinct minimal icons). Active pill gets the accent tint.
 */
export default function CategoryPills({
  active,
  onSelect,
}: CategoryPillsProps) {
  return (
    <nav
      aria-label="Quick actions"
      className="flex flex-wrap items-center justify-center gap-2.5"
    >
      {CATEGORIES.map(({ id, label, Icon }, index) => (
        <motion.button
          key={id}
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            ease: EASE_ENTER,
            delay: 0.38 + index * 0.06,
          }}
          onClick={() => onSelect(id)}
          aria-pressed={active === id}
          className={`pill-soft hover-lift inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm font-medium ${
            active === id
              ? "border-accent/40 bg-accent-soft text-accent"
              : "text-ink hover:bg-elevated"
          }`}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </motion.button>
      ))}
    </nav>
  );
}
