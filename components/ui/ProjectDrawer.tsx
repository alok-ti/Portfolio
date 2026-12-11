"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Code, ExternalLink, X } from "lucide-react";

import type { Project } from "@/data/portfolio";

interface ProjectDrawerProps {
  /** The project whose case study is open, or null when closed. */
  project: Project | null;
  onClose: () => void;
}

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;
const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

function isDesktopViewport(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 640px)").matches
  );
}

/**
 * ProjectDrawer — slide-over Architecture & Case Study panel.
 *
 * Desktop: sleek right-side drawer. Mobile: centered modal. Backdrop blur,
 * Escape key support, focus moved into the dialog on open and restored to
 * the trigger on close, page scroll locked while open.
 *
 * Content: full overview, System Architecture Breakdown (layer cards
 * Frontend -> API / Gateway -> Database / Cache), Key Engineering
 * Challenges & Trade-offs, full tech stack, and Live/GitHub CTAs.
 */
export default function ProjectDrawer({
  project,
  onClose,
}: ProjectDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(isDesktopViewport);

  /* Track viewport so the panel can be a right drawer on desktop and a
     centered modal on mobile — and switch live on resize. */
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /* Escape to close + body scroll lock + focus management. */
  useEffect(() => {
    if (!project) return;
    const trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-drawer"
          /* Flex container centers the modal on mobile, docks it to the
             right edge on desktop (sm+) — no CSS translate, so motion
             transforms stay GPU-composited. */
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:items-stretch sm:justify-end sm:p-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE_ENTER }}
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close case study"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-drawer-title"
            className="relative flex max-h-[86vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl sm:h-full sm:max-h-none sm:w-[560px] sm:max-w-none sm:rounded-none sm:rounded-l-2xl"
            initial={
              isDesktop ? { x: "100%" } : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={isDesktop ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              isDesktop ? { x: "100%" } : { opacity: 0, y: 24, scale: 0.96 }
            }
            transition={SPRING}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="metric rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent">
                    {project.category}
                  </span>
                  <span className="metric rounded-full border border-hairline px-2.5 py-1 text-[11px] text-muted">
                    {project.year}
                  </span>
                </div>
                <h2
                  id="project-drawer-title"
                  className="mt-2 truncate text-xl font-semibold tracking-tight text-ink"
                >
                  {project.title}
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="shrink-0 rounded-full border border-hairline p-2 text-muted transition-colors duration-[150ms] ease-micro hover:border-hairline-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable body */}
            <div
              data-lenis-prevent
              className="flex-1 space-y-8 overflow-y-auto px-6 py-6"
            >
              {/* Full project overview */}
              <section aria-label="Project overview">
                <p className="text-sm leading-relaxed text-ink/90">
                  {project.summary}
                </p>
                <div className="mt-3 rounded-[12px] border border-hairline bg-elevated/60 p-3.5">
                  <p className="metric text-[10px] uppercase tracking-[0.14em] text-muted">
                    Problem &amp; Solution
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
                    {project.problem}
                  </p>
                </div>
              </section>

              {/* System Architecture Breakdown */}
              <section aria-label="System architecture breakdown">
                <h3 className="text-sm font-semibold text-ink">
                  System Architecture Breakdown
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {project.architecture}
                </p>
                <ol className="mt-4 space-y-2">
                  {project.architectureLayers.map((layer, layerIndex) => (
                    <li key={layer.id}>
                      {layerIndex > 0 && (
                        <div
                          aria-hidden="true"
                          className="flex justify-center py-1"
                        >
                          <ChevronDown className="h-4 w-4 text-accent/60" />
                        </div>
                      )}
                      <div className="rounded-[12px] border border-hairline bg-elevated/60 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-accent"
                          />
                          <p className="metric text-xs uppercase tracking-[0.12em] text-accent">
                            {layer.layer}
                          </p>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {layer.description}
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                          {layer.tech.map((tech, techIndex) => (
                            <li
                              key={`${layer.id}-tech-${techIndex}`}
                              className="metric rounded-md border border-hairline bg-background px-2 py-0.5 text-[11px] text-muted"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Key Engineering Challenges & Trade-offs */}
              <section aria-label="Key engineering challenges and trade-offs">
                <h3 className="text-sm font-semibold text-ink">
                  Key Engineering Challenges &amp; Trade-offs
                </h3>
                <ol className="mt-3 space-y-2">
                  {project.challenges.map((challenge, challengeIndex) => (
                    <li
                      key={`${project.id}-challenge-${challengeIndex}`}
                      className="flex gap-3 rounded-[12px] border border-hairline bg-elevated/60 p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="metric text-xs text-accent"
                      >
                        {String(challengeIndex + 1).padStart(2, "0")}
                      </span>
                      <p className="text-sm leading-relaxed text-ink/90">
                        {challenge}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Full tech stack */}
              <section aria-label="Full tech stack">
                <h3 className="text-sm font-semibold text-ink">
                  Full Tech Stack
                </h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech, techIndex) => (
                    <li
                      key={`${project.id}-stack-${techIndex}`}
                      className="metric rounded-full border border-hairline bg-elevated px-3 py-1 text-xs text-muted"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Footer CTAs */}
            <div className="flex items-center gap-3 border-t border-hairline px-6 py-4">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity duration-[300ms] ease-ui hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                Live Demo
              </a>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-sm font-medium text-ink transition-colors duration-[300ms] ease-ui hover:border-hairline-hover hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <Code aria-hidden="true" className="h-3.5 w-3.5" />
                Source Code
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
