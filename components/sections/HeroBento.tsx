"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useTransform,
} from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  Cloud,
  Code,
  Database,
  Layers,
  Terminal as TerminalIcon,
} from "lucide-react";
import { personalInfo, skillGroups, type SkillCategory } from "@/data/portfolio";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Magnetic } from "@/components/ui/Magnetic";
import { HeroCanvas } from "@/components/effects/HeroCanvas";
import { useScrollToSection } from "@/components/providers/SmoothScrollProvider";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

const TERMINAL_PROMPT = `~${personalInfo.name.split(" ")[0]?.toLowerCase() ?? "user"}@portfolio`;

const COUNT_METRICS = [
  { value: 98.2, suffix: "%", decimals: 1, label: "VisionQC accuracy" },
  { value: 40, suffix: "min", decimals: 0, label: "Model deploy" },
  { value: 4, suffix: "×", decimals: 0, label: "MAPE improved" },
  { value: 45, suffix: "FPS", decimals: 0, label: "Edge vision" },
];

/* ---------- Marquee taxonomy (from skill data) ---------- */

const CATEGORY_ICONS: Record<string, typeof Code> = {
  Languages: Code,
  "AI / ML": BrainCircuit,
  "Frontend & UI": Layers,
  "Backend & Databases": Database,
  "Cloud & DevOps": Cloud,
};

interface MarqueeItem {
  id: string;
  label: string;
  group: SkillCategory;
  Icon: typeof Code;
}

const MARQUEE_ITEMS: MarqueeItem[] = skillGroups.flatMap((group) =>
  group.skills.map((skill, skillIndex) => ({
    id: `${group.category}-${skillIndex}`,
    label: skill,
    group: group.category,
    Icon: CATEGORY_ICONS[group.category] ?? Code,
  })),
);

function MarqueeChip({ item }: { item: MarqueeItem }) {
  const Icon = item.Icon;
  return (
    <span
      title={`${item.group}`}
      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hairline px-3.5 py-1.5 text-sm text-muted transition-colors duration-micro hover:border-accent/40 hover:text-ink"
    >
      <Icon size={14} aria-hidden="true" className="text-accent/70" />
      {item.label}
    </span>
  );
}

/* ---------- Deterministic contribution heatmap (seeded via sin-hash) ---------- */

function Heatmap() {
  const cells = useMemo(
    () =>
      Array.from({ length: 37 * 7 }, (_, i) => {
        const h = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        return ((h - Math.floor(h)) * 0.85 + 0.05) * (i % 13 === 0 ? 1 : 0.72);
      }),
    [],
  );
  return (
    <div>
      <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
        Commit activity
      </p>
      <div
        role="img"
        aria-label="Contribution heatmap — steady year-round commit cadence"
        className="grid grid-flow-col grid-rows-7 gap-[3px] overflow-hidden"
        style={{ height: 7 * 4 + 6 * 3 }}
      >
        {cells.map((level, i) => (
          <div
            key={i}
            className="aspect-square rounded-[2px]"
            style={{
              backgroundColor: `rgba(100, 255, 218, ${0.08 + level * 0.85})`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- Count-up metric (Numeric Metrics motion example) ---------- */

function Metric({
  value,
  suffix,
  decimals,
  label,
}: (typeof COUNT_METRICS)[number]) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => v.toFixed(decimals));
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, {
      duration: 1.1,
      ease: EASE_ENTER,
    });
    return controls.stop;
  }, [inView, mv, value]);

  useEffect(() => rounded.on("change", (v) => setDisplay(v)), [rounded]);

  return (
    <div ref={ref} className="metric">
      <span className="metric-value">
        {display}
        <span className="text-accent">{suffix}</span>
      </span>
      <span className="metric-label">{label}</span>
    </div>
  );
}

/**
 * HeroBento — editorial hero + dashboard strip (award-portfolio design language).
 *
 * Layout:
 *  - Editorial hero: mono greeting, huge name with teal period, muted tagline
 *    (word-stagger reveal), short bio, ghost CTAs.
 *  - Dashboard strip (3 cards): count-up metrics + commit heatmap, skill
 *    marquee, terminal launcher with mini preview.
 *
 * Motion beats (Scroll-linked Interactions + Numeric Metrics):
 *  1. Name: letter-scramble reveal (final state on SSR markup).
 *  2. Tagline: word-stagger — rises + fades (capped cascade).
 *  3. Stats: count-up whileInView with tabular figures.
 *  4. Marquee: constant-speed CSS loop, paused on hover/focus.
 *
 * Depth layers (Projection): canvas wireframe at far depth, aurora at mid,
 * cards with lift + spotlight at near, type on top.
 * Reduced motion: canvas renders one static frame, marquee is static,
 * reveals jump to final states.
 */
export function HeroBento() {
  const scrollToSection = useScrollToSection();
  const words = personalInfo.heroTagline.split(" ");

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative isolate overflow-hidden pt-28 pb-16 md:pt-32 md:pb-20"
    >
      {/* Layer 0 — Aurora atmosphere (Ambient Aurora Canvas) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="aurora-a" style={{ left: "-12%", top: "-18%" }} />
        <div className="aurora-b" style={{ right: "-18%", top: "6%" }} />
        <div className="aurora-c" style={{ left: "24%", top: "-22%" }} />
      </div>

      {/* Layer 1 — CGI wireframe (interactive on fine pointers) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <HeroCanvas />
      </div>

      {/* ---- Editorial hero ---- */}
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_ENTER }}
          className="font-mono text-sm tracking-wider text-accent md:text-base"
        >
          Hi, I&apos;m
        </motion.p>

        <h1 className="mt-3 text-[clamp(2.6rem,8vw,5.4rem)] font-bold leading-[1.02] tracking-tight">
          <motion.span
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_ENTER, delay: 0.08 }}
            className="block"
          >
            <span className="text-gradient">
              <ScrambleText text={personalInfo.name} className="inline-block" />
            </span>
            <span className="text-accent">.</span>
          </motion.span>
          <span aria-hidden="true" className="mt-1 block text-muted">
            {words.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  ease: EASE_ENTER,
                  delay: 0.22 + Math.min(index, 8) * 0.06,
                }}
                className="inline-block"
                style={{ marginRight: "0.34em" }}
              >
                {word}
              </motion.span>
            ))}
          </span>
          <span className="sr-only">{personalInfo.heroTagline}</span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_ENTER, delay: 0.35 }}
          className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg"
        >
          {personalInfo.shortBio}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_ENTER, delay: 0.45 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToSection("projects")}
              className="inline-flex items-center gap-2 rounded-md border border-accent/60 bg-accent/10 px-6 py-3.5 font-mono text-sm text-accent transition-colors duration-micro hover:border-accent hover:bg-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Check out my work <ArrowDownRight size={16} aria-hidden="true" />
            </button>
          </Magnetic>
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="inline-flex items-center gap-2 rounded-md border border-hairline px-6 py-3.5 font-mono text-sm text-ink transition-colors duration-micro hover:border-accent/50 hover:bg-accent/10 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Get in touch <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </Magnetic>
        </motion.div>
      </div>

      {/* ---- Dashboard strip (bento cards) ---- */}
      <div className="relative mx-auto mt-14 w-full max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card A — metrics + heatmap */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_ENTER, delay: 0.5 }}
            className="rounded-card border border-hairline bg-surface/70 p-5 backdrop-blur-sm"
          >
            <div className="grid grid-cols-2 gap-3">
              {COUNT_METRICS.map((m) => (
                <Metric key={m.label} {...m} />
              ))}
            </div>
            <div className="mt-5 border-t border-hairline pt-4">
              <Heatmap />
            </div>
          </motion.div>

          {/* Card B — skill marquee */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_ENTER, delay: 0.58 }}
            className="group relative overflow-hidden rounded-card border border-hairline bg-surface/70 p-5 backdrop-blur-sm"
          >
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Stack marquee
            </p>
            <div
              className="marquee relative flex flex-col gap-3"
              style={{
                maskImage:
                  "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
              }}
            >
              <div className="flex w-max gap-3 hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:[animation:none]">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item) => (
                  <MarqueeChip key={item.id} item={item} />
                ))}
              </div>
            </div>
            <p className="mt-4 border-t border-hairline pt-3 text-xs leading-relaxed text-muted">
              <span className="text-ink">Full-stack by discipline, ML by focus</span>
              {" — every tier from data pipelines to edge inference."}
            </p>
          </motion.div>

          {/* Card C — terminal launcher */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_ENTER, delay: 0.66 }}
            className="flex flex-col rounded-card border border-hairline bg-surface/70 p-5 backdrop-blur-sm"
          >
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Interactive terminal
            </p>
            <div
              aria-hidden="true"
              className="flex-1 space-y-1.5 rounded-control border border-hairline bg-background/60 p-3 font-mono text-[11px] leading-relaxed text-muted"
            >
              <p className="text-accent">
                {TERMINAL_PROMPT}
                <span className="ml-2 text-muted">whoami</span>
              </p>
              <p>{personalInfo.shortBio.split(".")[0]}.</p>
              <p className="text-accent">
                {TERMINAL_PROMPT}
                <span className="ml-2 animate-pulse text-muted motion-reduce:animate-none">
                  <span aria-hidden="true">█</span>
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("terminal")}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-accent/60 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent transition-colors duration-micro hover:bg-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <TerminalIcon size={15} aria-hidden="true" /> Open terminal
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
