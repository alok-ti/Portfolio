"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

interface PromptBarProps {
  onSubmit: (text: string) => void;
}

/**
 * PromptBar — pill-shaped conversational input with a circular send
 * button (skill: interactive prompt bar, 48px+ touch height). Enter
 * submits; empty input is ignored — never a dead input.
 */
export default function PromptBar({ onSubmit }: PromptBarProps) {
  const [value, setValue] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    onSubmit(text);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.3 }}
      onSubmit={submit}
      role="search"
      aria-label="Ask me anything"
      className="mx-auto flex w-full max-w-xl items-center gap-2 rounded-full border border-hairline bg-surface p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-colors duration-ui focus-within:border-accent/50"
    >
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Ask me anything..."
        aria-label="Ask me anything"
        className="min-h-[44px] flex-1 rounded-full bg-transparent px-4 text-[15px] text-ink placeholder:text-muted focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Send prompt"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-transform duration-micro hover:scale-105 active:scale-95"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </motion.form>
  );
}
