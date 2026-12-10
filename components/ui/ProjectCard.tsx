"use client";

import { Code, ExternalLink, FileText } from "lucide-react";

import { SpotlightCard } from "@/components/ui/SpotlightCard";
import type { Project } from "@/data/portfolio";

interface ProjectCardProps {
  project: Project;
  onOpenCaseStudy: (project: Project) => void;
}

/**
 * ProjectCard — engineering-substance project card.
 *
 * Wraps SpotlightCard (cursor-tracking indigo glow) and structures the
 * content around engineering value: category/year pills, one-line summary,
 * a Problem & Solution block, a distinct monospace Engineering Impact
 * callout, tech badges, and an action footer with the case-study drawer
 * trigger plus direct Live Demo / Source Code icon links.
 */
export default function ProjectCard({
  project,
  onOpenCaseStudy,
}: ProjectCardProps) {
  return (
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col">
        {/* Category pill + Year badge */}
        <div className="flex items-center justify-between gap-3">
          <span className="metric rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent">
            {project.category}
          </span>
          <span className="metric rounded-full border border-hairline px-2.5 py-1 text-[11px] text-muted">
            {project.year}
          </span>
        </div>

        {/* Title & 1-line summary */}
        <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink">
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {project.summary}
        </p>

        {/* Problem & Solution block */}
        <div className="mt-4 rounded-[12px] border border-hairline bg-elevated/60 p-3.5">
          <p className="metric text-[10px] uppercase tracking-[0.14em] text-muted">
            Problem &amp; Solution
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
            {project.problem}
          </p>
        </div>

        {/* Engineering Impact callout */}
        <div className="mt-3 inline-flex items-center gap-2 self-start rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span className="metric text-xs text-accent">
            {project.engineeringImpact}
          </span>
        </div>

        {/* Tech stack badges */}
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.map((tech, techIndex) => (
            <li
              key={`${project.id}-tech-${techIndex}`}
              className="metric rounded-md border border-hairline bg-background px-2 py-1 text-[11px] text-muted"
            >
              {tech}
            </li>
          ))}
        </ul>

        {/* Action footer */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
          <button
            type="button"
            onClick={() => onOpenCaseStudy(project)}
            className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-medium text-accent transition-colors duration-[300ms] ease-ui hover:border-accent hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <FileText aria-hidden="true" className="h-3.5 w-3.5" />
            Case Study &amp; Architecture
          </button>
          <div className="flex items-center gap-1">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live demo of ${project.title}`}
              className="rounded-full border border-hairline p-2 text-muted transition-colors duration-[150ms] ease-micro hover:border-hairline-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.title}`}
              className="rounded-full border border-hairline p-2 text-muted transition-colors duration-[150ms] ease-micro hover:border-hairline-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Code aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}
