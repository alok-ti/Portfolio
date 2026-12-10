"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import ProjectCard from "@/components/ui/ProjectCard";
import ProjectDrawer from "@/components/ui/ProjectDrawer";
import { projects, type Project, type ProjectCategory } from "@/data/portfolio";

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

interface FilterTab {
  id: string;
  label: string;
  category: ProjectCategory | "All";
}

const FILTER_TABS: readonly FilterTab[] = [
  { id: "all", label: "All", category: "All" },
  { id: "full-stack", label: "Full-Stack", category: "Full-Stack" },
  {
    id: "systems-backend",
    label: "Systems/Backend",
    category: "Systems/Backend",
  },
  { id: "ai-tools", label: "AI/Tools", category: "AI/Tools" },
];

/**
 * ProjectsSection — featured engineering projects with category filters
 * and the slide-over case-study drawer.
 *
 * Filter tabs share one sliding active pill (`layoutId`), and card
 * filtering animates smoothly via `AnimatePresence mode="popLayout"` with
 * `layout` on each card.
 */
export default function ProjectsSection() {
  const [activeFilterId, setActiveFilterId] = useState<string>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const activeTab = FILTER_TABS.find((tab) => tab.id === activeFilterId);
  const activeCategory = activeTab?.category ?? "All";
  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
    >
      {/* Section header */}
      <p className="metric text-xs uppercase tracking-[0.18em] text-accent">
        Selected Work
      </p>
      <h2
        id="projects-title"
        className="mt-3 text-3xl font-semibold tracking-tight text-ink"
      >
        Featured Engineering Projects
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
        Systems built end to end — each with the problem it solves, how it is
        architected, and the measurable impact it shipped.
      </p>

      {/* Filter tabs with sliding active pill */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="mt-8 inline-flex flex-wrap gap-1 rounded-full border border-hairline bg-surface/70 p-1"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = tab.id === activeFilterId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilterId(tab.id)}
              className={`relative rounded-full px-4 py-2 text-sm transition-colors duration-[300ms] ease-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                isActive ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="projectFilterPill"
                  className="absolute inset-0 rounded-full border border-hairline-hover bg-elevated"
                  transition={SPRING}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Project cards — popLayout filtering */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              layout
              className="h-full"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={SPRING}
            >
              <ProjectCard
                project={project}
                onOpenCaseStudy={setSelectedProject}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredProjects.length === 0 && (
        <p className="mt-8 text-sm text-muted">
          No projects in this category yet.
        </p>
      )}

      {/* Case study drawer */}
      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
