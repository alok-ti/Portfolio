"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ExternalLink, Globe, Sparkles } from "lucide-react";
import type { Category, Source } from "@/lib/search";
import { externalSearchLinks } from "@/lib/search";
import MeCard from "@/components/cards/MeCard";
import ProjectsCard from "@/components/cards/ProjectsCard";
import SkillsCard from "@/components/cards/SkillsCard";
import FunCard from "@/components/cards/FunCard";
import ContactCard from "@/components/cards/ContactCard";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

export interface StreamChip {
  label: string;
  type: "prompt" | "category";
  value: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: Source;
  category?: Category;
  web?: {
    title: string;
    summary: string;
    url: string;
    sourceName: string;
    thumbnail?: string;
  };
  suggestions?: StreamChip[];
  externalQuery?: string;
  /** Numbered sources behind a synthesized web answer. */
  citations?: Array<{ index: number; title: string; url: string; sourceName: string }>;
  /** Answer-engine telemetry: intent, latency, source names. */
  meta?: { intent: string; latencyMs: number; sources: string[] };
}

const CARD_MAP: Record<Category, () => React.JSX.Element> = {
  me: MeCard,
  projects: ProjectsCard,
  skills: SkillsCard,
  fun: FunCard,
  contact: ContactCard,
};

const SOURCE_META: Record<Source, { label: string; className: string }> = {
  portfolio: { label: "Portfolio", className: "bg-accent-soft text-accent" },
  web: { label: "Live Web", className: "bg-emerald-50 text-emerald-700" },
  offline: { label: "Offline", className: "bg-elevated text-muted" },
  ai: { label: "AI", className: "bg-violet-50 text-violet-700" },
};

function SourceBadge({ source }: { source: Source }) {
  const meta = SOURCE_META[source];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${meta.className}`}
    >
      {source === "web" ? <Globe size={11} aria-hidden="true" /> : null}
      {source === "ai" ? <Sparkles size={11} aria-hidden="true" /> : null}
      {meta.label}
    </span>
  );
}

interface ConversationProps {
  messages: Message[];
  loading: boolean;
  onChip: (chip: StreamChip) => void;
}

/**
 * TypewriterText — word-by-word reveal for assistant answers
 * (AI-feel). CSS keyframes only (GPU-friendly); reduced-motion
 * users see the full text immediately via a media query.
 */
function TypewriterText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, index) => (
        <span
          key={`${index}-${word}`}
          className="type-word"
          style={{ animationDelay: `${Math.min(index, 80) * 0.026 + (index > 80 ? 0.6 : 0)}s` }}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/**
 * Conversation — the scrollable message stream (skill: conversational
 * stream of messages and interactive cards). User bubbles, assistant
 * replies with source badges, rich web summary cards, expandable
 * portfolio cards, follow-up chips, and external-search fallback chips.
 * Auto-scrolls to the newest message.
 */
export default function Conversation({
  messages,
  loading,
  onChip,
}: ConversationProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({
      top: node.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [messages, loading]);

  return (
    <div
      ref={scrollRef}
      aria-live="polite"
      aria-label="Conversation"
      className="h-full overflow-y-auto px-5 pb-8 md:px-8"
    >
      <div className="mx-auto w-full max-w-3xl space-y-4 pt-2">
        {messages.map((message) =>
          message.role === "user" ? (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_ENTER }}
              className="flex justify-end"
            >
              <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-accent px-4 py-2.5 text-[15px] leading-relaxed text-white">
                {message.text}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_ENTER }}
              className="space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <div className="flex-1 space-y-2.5">
                  {message.source ? <SourceBadge source={message.source} /> : null}
                  <p className="text-[15px] leading-relaxed text-ink">
                    <TypewriterText text={message.text} />
                  </p>
                </div>
              </div>

              {/* Live-web summary card */}
              {message.web ? (
                <div className="card-soft hover-lift p-5">
                  <div className="flex items-start gap-4">
                    {message.web.thumbnail ? (
                      // External thumbnail — direct img, static export friendly.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={message.web.thumbnail}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-[12px] border border-hairline object-cover"
                      />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-muted">
                        {message.web.sourceName}
                      </p>
                      <h3 className="mt-0.5 text-[15px] font-semibold text-ink">
                        {message.web.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed text-muted">
                        {message.web.summary}
                      </p>
                      {message.web.url ? (
                        <a
                          href={message.web.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                        >
                          Read more{" "}
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Answer-engine footer — telemetry + numbered citations */}
              {message.meta || (message.citations && message.citations.length > 0) ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {message.meta ? (
                    <span className="metric text-[10px] text-muted">
                      {message.meta.intent} · {message.meta.latencyMs}ms
                      {message.meta.sources.length > 0
                        ? ` · ${message.meta.sources.length} source${message.meta.sources.length > 1 ? "s" : ""}`
                        : ""}
                    </span>
                  ) : null}
                  {message.citations?.map((citation) => (
                    <a
                      key={citation.index}
                      href={citation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={citation.title}
                      className="inline-flex items-center gap-1 text-[11px] text-muted transition-colors duration-micro hover:text-ink"
                    >
                      <span className="rounded-full border border-hairline px-1.5 py-0.5 text-[10px]">
                        [{citation.index}]
                      </span>
                      {citation.sourceName}
                    </a>
                  ))}
                </div>
              ) : null}

              {/* Portfolio category card */}
              {message.category && message.category in CARD_MAP ? (
                <div>
                  {(() => {
                    const Card = CARD_MAP[message.category as Category];
                    return <Card />;
                  })()}
                </div>
              ) : null}

              {/* External search chips (fallback) */}
              {message.externalQuery ? (
                <div className="flex flex-wrap items-center gap-2">
                  {externalSearchLinks(message.externalQuery).map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pill-soft hover-lift inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-ink hover:bg-elevated"
                    >
                      <Globe size={13} aria-hidden="true" />
                      Search {link.label}
                    </a>
                  ))}
                </div>
              ) : null}

              {/* Follow-up suggestion chips */}
              {message.suggestions && message.suggestions.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  {message.suggestions.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => onChip(chip)}
                      className="pill-soft hover-lift inline-flex items-center px-4 py-2 text-sm text-muted hover:bg-elevated hover:text-ink"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </motion.div>
          ),
        )}

        {/* Loading state */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_ENTER }}
            className="flex items-center gap-2.5"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-hairline-hover border-t-accent motion-reduce:animate-none"
            />
            <p className="text-sm text-muted">Thinking &amp; searching…</p>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
