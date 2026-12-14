"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import TopBar from "@/components/app/TopBar";
import HeroLanding from "@/components/app/HeroLanding";
import PromptBar from "@/components/app/PromptBar";
import CategoryPills from "@/components/app/CategoryPills";
import Conversation, {
  type Message,
  type StreamChip,
} from "@/components/app/Conversation";
import { answerQuery, type Answer, type Category } from "@/lib/search";
import { personalInfo } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

const PILL_REPLIES: Record<Category, string> = {
  me: "A quick introduction — and where I've worked.",
  projects: "Here are the systems I've built end to end — open any card for the full case study.",
  skills: "This is the stack I reach for in production.",
  fun: "Something a little more hands-on — try a command in the terminal.",
  contact: "Let's talk — my inbox is open.",
};

function answerToMessage(answer: Answer, id: string): Message {
  const message: Message = {
    id,
    role: "assistant",
    text: answer.reply,
  };
  if (answer.source) message.source = answer.source;
  if (answer.category) message.category = answer.category;
  if (answer.web) message.web = answer.web;
  if (answer.externalQuery) message.externalQuery = answer.externalQuery;
  if (answer.citations) message.citations = answer.citations;
  if (answer.meta) message.meta = answer.meta;
  if (answer.suggestions) {
    message.suggestions = answer.suggestions.map((suggestion) => ({
      label: suggestion.label,
      type: "prompt",
      value: suggestion.label,
    }));
  }
  return message;
}

/**
 * Home — the universal search portfolio.
 *
 * One clean viewport with two states:
 *  - Hero landing: greeting + role headline + memoji.
 *  - Conversation: message stream answering anything — local portfolio
 *    knowledge, offline utilities, live web summaries, and graceful
 *    fallback chips (4-layer pipeline in lib/search).
 * The prompt bar + category pills stay pinned in a shared bottom dock;
 * ESC (or the brand mark) resets to the hero.
 */
export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const idCounter = useRef(0);
  const busyRef = useRef(false);

  /**
   * View Transitions — hero ↔ conversation commits morph smoothly when
   * the browser supports the API; falls back to a plain update otherwise.
   */
  const commit = useCallback((update: () => void) => {
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => void;
    };
    if (typeof doc.startViewTransition === "function") {
      doc.startViewTransition(() => flushSync(update));
    } else {
      update();
    }
  }, []);

  const nextId = useCallback(() => {
    idCounter.current += 1;
    return `msg-${idCounter.current}`;
  }, []);

  const ask = useCallback(
    async (text: string) => {
      if (busyRef.current) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      busyRef.current = true;
      setLoading(true);
      commit(() => {
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: "user", text: trimmed },
        ]);
      });

      try {
        const answer = await answerQuery(trimmed);
        if (answer.openResume) {
          window.open(personalInfo.resumeUrl, "_blank", "noopener,noreferrer");
        }
        if (answer.category) setActiveCategory(answer.category);
        setMessages((prev) => [
          ...prev,
          answerToMessage(answer, nextId()),
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: "Something went wrong while answering — please try again, or reach me at my email below.",
            source: "offline",
          },
        ]);
      } finally {
        setLoading(false);
        busyRef.current = false;
      }
    },
    [commit, nextId],
  );

  const handlePill = useCallback(
    (category: Category) => {
      if (busyRef.current) return;
      setActiveCategory(category);
      commit(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: PILL_REPLIES[category],
            source: "portfolio",
            category,
          },
        ]);
      });
    },
    [commit, nextId],
  );

  const handleChip = useCallback(
    (chip: StreamChip) => {
      if (chip.type === "category") {
        handlePill(chip.value as Category);
      } else {
        void ask(chip.value);
      }
    },
    [ask, handlePill],
  );

  const goHome = useCallback(() => {
    commit(() => {
      setMessages([]);
      setActiveCategory(null);
      setLoading(false);
    });
  }, [commit]);

  // ESC resets to the hero state.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") goHome();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goHome]);

  const inConversation = messages.length > 0 || loading;

  return (
    <div
      id="main"
      className="relative z-10 flex h-[100dvh] flex-col overflow-hidden"
    >
      <TopBar onHome={goHome} />

      {/* Content area — hero or conversation */}
      <main className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait">
          {!inConversation ? (
            <HeroLanding key="hero" />
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: EASE_ENTER }}
              className="h-full"
            >
              <Conversation
                messages={messages}
                loading={loading}
                onChip={handleChip}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Shared bottom dock — prompt + pills (no jump between states) */}
      <div className="shrink-0 px-5 pb-6 pt-2 md:px-8">
        <PromptBar onSubmit={ask} busy={loading} />
        <div className="mt-3.5">
          <CategoryPills active={activeCategory} onSelect={handlePill} />
        </div>
      </div>
    </div>
  );
}
