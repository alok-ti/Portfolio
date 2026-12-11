"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import TopBar from "@/components/app/TopBar";
import HeroLanding from "@/components/app/HeroLanding";
import PromptBar from "@/components/app/PromptBar";
import CategoryPills from "@/components/app/CategoryPills";
import ActiveView from "@/components/app/ActiveView";
import { matchIntent, type Category } from "@/lib/intents";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/**
 * Home — the aaabadcode-style conversational portfolio.
 *
 * Two states inside one clean viewport:
 *  - Hero landing: greeting + role headline + memoji (center).
 *  - Active conversation: compact identity bar + reply + modular card.
 * The prompt bar + category pills live in a shared bottom dock so the
 * transition never jumps. ESC (or the brand mark) returns to the hero.
 */
export default function Home() {
  const [category, setCategory] = useState<Category | null>(null);
  const [reply, setReply] = useState("");

  const openCategory = useCallback((next: Category, nextReply: string) => {
    setCategory(next);
    setReply(nextReply);
  }, []);

  const goHome = useCallback(() => {
    setCategory(null);
    setReply("");
  }, []);

  const handlePrompt = useCallback(
    (text: string) => {
      const result = matchIntent(text);
      if (result.openResume) {
        window.open("/resume.pdf", "_blank", "noopener,noreferrer");
      }
      if (result.category) {
        openCategory(result.category, result.reply);
      } else {
        setReply(result.reply);
        if (category === null) {
          // Stay on hero but surface the reply above the dock.
          setCategory(null);
        }
      }
    },
    [category, openCategory],
  );

  const handlePill = useCallback(
    (next: Category) => {
      const replies: Record<Category, string> = {
        me: "A quick introduction — and where I've worked.",
        projects: "Here are the systems I've built end to end — open any card for the full case study.",
        skills: "This is the stack I reach for in production.",
        fun: "Something a little more hands-on — try a command in the terminal.",
        contact: "Let's talk — my inbox is open.",
      };
      openCategory(next, replies[next]);
    },
    [openCategory],
  );

  // ESC returns to the hero state.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") goHome();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goHome]);

  return (
    <div id="main" className="flex h-[100dvh] flex-col overflow-hidden">
      <TopBar onHome={goHome} />

      {/* Content area — hero or active conversation */}
      <main className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait">
          {category === null ? (
            <HeroLanding key="hero" />
          ) : (
            <ActiveView key={category} category={category} reply={reply} />
          )}
        </AnimatePresence>

        {/* Hero-state reply bubble (prompt answers without leaving home) */}
        {category === null && reply ? (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_ENTER }}
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto max-w-xl px-6 text-center text-sm text-muted"
          >
            {reply}
          </motion.p>
        ) : null}
      </main>

      {/* Shared bottom dock — prompt + pills (no jump between states) */}
      <div className="shrink-0 px-5 pb-6 pt-2 md:px-8">
        <PromptBar onSubmit={handlePrompt} />
        <div className="mt-3.5">
          <CategoryPills active={category} onSelect={handlePill} />
        </div>
      </div>
    </div>
  );
}
