"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowUpRight,
  BrainCircuit,
  Check,
  Cloud,
  Code,
  Copy,
  Database,
  Layers,
  Terminal,
} from "lucide-react";
import { personalInfo, projects, skillGroups } from "@/data/portfolio";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Magnetic } from "@/components/ui/Magnetic";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { HeroCanvas } from "@/components/effects/HeroCanvas";
import { copyToClipboard } from "@/lib/clipboard";
import { useToast } from "@/components/ui/Toast";
import { useScrollToSection } from "@/components/providers/SmoothScrollProvider";

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;
const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

/* Count-up for the Projects Shipped metric — starts at the true value
   (SSR/hydration safe) and animates 0 -> target once it enters view. */
function useCountUp(target: number, active: boolean): number {
  const [value, setValue] = useState(target);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!active || startedRef.current) return;
    startedRef.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setValue(0);
    const duration = 900;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, target]);

  return value;
}

const CATEGORY_ICONS: Record<string, typeof Code> = {
  Languages: Code,
  "AI / ML": BrainCircuit,
  "Frontend & UI": Layers,
  "Backend & Databases": Database,
  "Cloud & DevOps": Cloud,
};

/* ------------------------------------------------------------
 *  Deterministic heatmap data (identical on server and client,
 *  so hydration never mismatches).
 * ---------------------------------------------------------- */

const HEATMAP_WEEKS = 37;
const HEATMAP_DAYS = 7;

function deterministicLevel(index: number): number {
  const noise = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  const value = noise - Math.floor(noise);
  if (value > 0.86) return 4;
  if (value > 0.68) return 3;
  if (value > 0.46) return 2;
  if (value > 0.22) return 1;
  return 0;
}

const HEATMAP_CELLS = Array.from(
  { length: HEATMAP_WEEKS * HEATMAP_DAYS },
  (_, index) => deterministicLevel(index),
);

const HEATMAP_OPACITY = [0.08, 0.28, 0.5, 0.75, 1] as const;

/* ------------------------------------------------------------
 *  Marquee data — every skill listed twice for a seamless loop.
 * ---------------------------------------------------------- */

interface MarqueeItem {
  id: string;
  label: string;
  Icon: typeof Code;
}

const MARQUEE_ITEMS: MarqueeItem[] = skillGroups.flatMap((group) =>
  group.skills.map((skill, skillIndex) => ({
    id: `${group.category}-${skillIndex}`,
    label: skill,
    Icon: CATEGORY_ICONS[group.category] ?? Code,
  })),
);

/* ============================================================
 *  HeroBento — asymmetric 12-column bento grid
 * ============================================================ */

export function HeroBento() {
  const { showToast } = useToast();
  const scrollToSection = useScrollToSection();

  const [isEmailCopied, setIsEmailCopied] = useState(false);
  const countRef = useRef<HTMLSpanElement>(null);
  const countInView = useInView(countRef, { once: true, margin: "-40px" });
  const projectCount = useCountUp(projects.length, countInView);

  const copyEmail = useCallback(async () => {
    const copied = await copyToClipboard(personalInfo.email);
    if (copied) {
      setIsEmailCopied(true);
      showToast("Email copied to clipboard", "success");
      window.setTimeout(() => setIsEmailCopied(false), 2000);
    } else {
      showToast("Could not copy email", "error");
    }
  }, [showToast]);

  const launchTerminal = useCallback(() => {
    scrollToSection("terminal");
    window.setTimeout(() => {
      document.getElementById("terminal-input")?.focus({ preventScroll: true });
    }, 650);
  }, [scrollToSection]);

  return (
    <section
      id="hero"
      className="relative mx-auto flex min-h-dvh w-full max-w-6xl scroll-mt-28 flex-col justify-center px-6 pb-24 pt-28"
    >
      {/* Ambient texture layer — slow-drifting aurora + CGI wireframe canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="aurora aurora-c" />
        <HeroCanvas />
      </div>
      <div className="relative grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* ---- Card 1 — Main identity & pitch ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0 }}
          className="md:col-span-8"
        >
          <SpotlightCard className="h-full">
            <div className="flex h-full flex-col justify-between p-8 md:p-10">
              <div>
                <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-elevated px-4 py-1.5">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span className="metric text-xs tracking-wide text-muted">
                    {personalInfo.availabilityStatus}
                  </span>
                </p>

                <h1 className="mt-7 max-w-2xl text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl md:text-6xl">
                  <span className="text-gradient">
                    {personalInfo.name.split(" ").map((word, wordIndex) => (
                      <motion.span
                        key={`hero-name-${wordIndex}`}
                        className="mr-[0.28em] inline-block"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.6,
                          ease: EASE_ENTER,
                          delay: 0.1 + wordIndex * 0.06,
                        }}
                      >
                        <ScrambleText
                          text={word}
                          delay={260 + wordIndex * 110}
                        />
                      </motion.span>
                    ))}
                  </span>
                  <span className="block text-muted">
                    {personalInfo.roleHeadline
                      .split(" ")
                      .map((word, wordIndex) => (
                        <motion.span
                          key={`hero-role-${wordIndex}`}
                          className="mr-[0.28em] inline-block"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.6,
                            ease: EASE_ENTER,
                            delay: 0.28 + wordIndex * 0.05,
                          }}
                        >
                          {word}
                        </motion.span>
                      ))}
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
                  {personalInfo.shortBio}
                </p>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Magnetic className="inline-flex">
                  <button
                    type="button"
                    onClick={() => scrollToSection("projects")}
                    className="glow-accent inline-flex items-center gap-2 rounded-[8px] bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    View Engineering Work
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnetic>

                <Magnetic className="inline-flex">
                <button
                  type="button"
                  onClick={() => void copyEmail()}
                  aria-label={isEmailCopied ? "Email copied" : "Copy email address"}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-white/10 bg-elevated px-6 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-white/20 hover:bg-surface"
                >
                  <span className="relative flex h-4 w-4 items-center justify-center">
                    <AnimatePresence initial={false} mode="wait">
                      {isEmailCopied ? (
                        <motion.span
                          key="check"
                          initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                          animate={{ scale: 1, opacity: 1, rotate: 0 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={SPRING}
                          className="absolute"
                        >
                          <Check
                            className="h-4 w-4 text-emerald-400"
                            aria-hidden="true"
                          />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={SPRING}
                          className="absolute"
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  {isEmailCopied ? "Copied!" : "Copy Email"}
                </button>
                </Magnetic>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* ---- Card 2 — Engineering highlights & activity ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.07 }}
          className="md:col-span-4"
        >
          <SpotlightCard className="h-full">
            <div className="flex h-full flex-col p-6 md:p-7">
              <ul className="space-y-3">
                <li className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-medium text-muted">
                    Projects Shipped
                  </span>
                  <span
                    ref={countRef}
                    className="metric text-sm font-semibold text-ink"
                  >
                    {projectCount}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-medium text-muted">
                    Core Focus
                  </span>
                  <span className="metric text-right text-sm font-semibold text-accent">
                    {personalInfo.roleHeadline}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-medium text-muted">
                    Location / TZ
                  </span>
                  <span className="metric text-right text-sm font-semibold text-ink">
                    {personalInfo.location}
                  </span>
                </li>
              </ul>

              {/* GitHub-style contribution heatmap */}
              <div className="mt-6 border-t border-hairline pt-5">
                <p className="metric text-[11px] uppercase tracking-[0.12em] text-muted">
                  Activity
                </p>
                <div
                  aria-label="Contribution activity heatmap"
                  role="img"
                  className="mt-3 overflow-hidden"
                >
                  <div
                    className="grid grid-flow-col grid-rows-7 gap-[3px]"
                    aria-hidden="true"
                  >
                    {HEATMAP_CELLS.map((level, index) => (
                      <span
                        key={index}
                        className="h-[7px] w-[7px] rounded-[2px] bg-accent"
                        style={{ opacity: HEATMAP_OPACITY[level] ?? 0.08 }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-end gap-1.5">
                  <span className="metric text-[10px] text-muted">Less</span>
                  {HEATMAP_OPACITY.map((opacity) => (
                    <span
                      key={opacity}
                      className="h-[7px] w-[7px] rounded-[2px] bg-accent"
                      style={{ opacity }}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="metric text-[10px] text-muted">More</span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* ---- Card 3 — Infinite tech stack marquee ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.14 }}
          className="md:col-span-7"
        >
          <SpotlightCard className="h-full">
            <div className="flex h-full flex-col justify-center p-6 md:p-7">
              <p className="metric text-[11px] uppercase tracking-[0.12em] text-muted">
                Core Technologies
              </p>

              <div className="relative mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
                <div className="marquee-track flex w-max items-center gap-4">
                  {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
                    <span
                      key={`${item.id}-${index}`}
                      className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/10 bg-elevated px-4 py-2.5"
                    >
                      <item.Icon
                        className="h-4 w-4 text-accent"
                        aria-hidden="true"
                      />
                      <span className="metric text-xs text-ink">
                        {item.label}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <ul className="sr-only">
                {MARQUEE_ITEMS.map((item) => (
                  <li key={item.id}>{item.label}</li>
                ))}
              </ul>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* ---- Card 4 — Developer mode / CLI launcher ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.21 }}
          className="md:col-span-5"
        >
          <SpotlightCard className="h-full">
            <div className="flex h-full flex-col justify-between p-6 md:p-7">
              <div
                aria-hidden="true"
                className="rounded-[10px] border border-hairline bg-background p-4"
              >
                <p className="metric text-xs leading-relaxed text-muted">
                  <span className="text-accent">visitor@portfolio</span>
                  <span className="text-ink">:~$</span> whoami
                </p>
                <p className="metric mt-1.5 truncate text-xs leading-relaxed text-ink">
                  {personalInfo.name} — {personalInfo.roleHeadline}
                </p>
                <p className="metric mt-1 text-xs leading-relaxed text-muted">
                  <span className="text-accent">visitor@portfolio</span>
                  <span className="text-ink">:~$</span>{" "}
                  <span className="inline-block h-3.5 w-2 animate-pulse bg-accent/70 align-middle" />
                </p>
              </div>

              <button
                type="button"
                onClick={launchTerminal}
                className="btn-sheen glow-accent mt-6 inline-flex items-center gap-2.5 rounded-[8px] border border-accent/40 bg-accent/10 px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-accent/20"
              >
                <Terminal className="h-4 w-4 text-accent" aria-hidden="true" />
                Launch Interactive Terminal
                <span className="metric text-accent" aria-hidden="true">
                  &gt;_
                </span>
              </button>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
