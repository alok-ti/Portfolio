"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, ChevronDown, Code } from "lucide-react";
import { projects, type Project } from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

function ProjectRow({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.article
      layout="position"
      className="card-soft hover-lift overflow-hidden"
    >
      {/* Project screenshot — static preview with zero layout shift */}
      <div className="relative h-40 w-full overflow-hidden border-b border-hairline md:h-48">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${project.imageUrl}`}
          alt={`${project.title} — interface preview`}
          width={1200}
          height={640}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 via-transparent to-transparent" />
      </div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent md:p-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent">
            {project.category}
          </span>
          <span className="metric text-xs text-muted">{project.year}</span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`ml-auto text-muted transition-transform duration-ui ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
        <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-ink">
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {project.summary}
        </p>
        <p className="metric mt-2.5 text-sm font-medium text-accent">
          {project.engineeringImpact}
        </p>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_ENTER }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-hairline px-5 pb-5 pt-4 md:px-6 md:pb-6">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Problem
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {project.problem}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Architecture
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {project.architecture}
                </p>
                <ol className="mt-2.5 space-y-1">
                  {project.architectureLayers.map((layer) => (
                    <li
                      key={layer.id}
                      className="flex flex-wrap gap-x-2 text-sm text-muted"
                    >
                      <span className="font-medium text-ink">{layer.layer}</span>
                      <span>— {layer.description}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Hardest problems
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                  {project.challenges.map((challenge) => (
                    <li key={challenge}>{challenge}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-elevated px-2.5 py-1 text-xs text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-white transition-transform duration-micro hover:scale-[1.03]"
                >
                  Live demo <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-soft hover-lift inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-ink hover:bg-elevated"
                >
                  <Code size={13} aria-hidden="true" /> Source
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

/**
 * ProjectsCard — interactive project grid; each card expands into the
 * full case study (skill: interactive project grid).
 */
export default function ProjectsCard() {
  return (
    <motion.section
      aria-label="Projects"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.12 }}
      className="grid gap-4"
    >
      {projects.map((project, index) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease: EASE_ENTER,
            delay: 0.14 + Math.min(index, 8) * 0.07,
          }}
        >
          <ProjectRow project={project} />
        </motion.div>
      ))}
    </motion.section>
  );
}
