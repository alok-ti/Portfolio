"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Command, Download, Menu, X } from "lucide-react";
import { personalInfo } from "@/data/portfolio";
import { useCommandPalette } from "@/components/navigation/CommandPalette";
import { useScrollToSection } from "@/components/providers/SmoothScrollProvider";

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

interface NavLink {
  id: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "terminal", label: "Terminal" },
  { id: "contact", label: "Contact" },
];

/** Monogram initials derived from the name, e.g. "Alok Tiwari" -> "AT". */
function getMonogram(name: string): string {
  const initials = name
    .replace(/[^a-zA-Z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();
  return initials.slice(0, 2);
}

/**
 * Navbar — centered floating glassmorphic pill.
 *
 * - Sticky pill: `top-4 z-40`, frosted `#111113` glass over content.
 * - Scroll-spy: the active section is marked by a spring-animated
 *   indicator pill (`layoutId="navIndicator"`).
 * - `⌘K` trigger opens the global command palette.
 * - Compact drawer menu on small screens.
 */
export function Navbar() {
  const { openPalette } = useCommandPalette();
  const scrollToSection = useScrollToSection();

  const [activeSection, setActiveSection] = useState<string>("hero");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState("⌘K");

  useEffect(() => {
    const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
    setShortcutLabel(isMac ? "⌘K" : "Ctrl K");
  }, []);

  /* ---- Scroll-spy ---- */

  useEffect(() => {
    const sectionIds = ["hero", ...NAV_LINKS.map((link) => link.id)];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  /* ---- Drawer: Escape closes ---- */

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setIsDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen]);

  const handleNavigate = (sectionId: string) => {
    setIsDrawerOpen(false);
    scrollToSection(sectionId);
  };

  const openResume = () => {
    window.open(personalInfo.resumeUrl, "_blank", "noopener,noreferrer");
  };

  const monogram = getMonogram(personalInfo.name);

  return (
    <header className="sticky top-4 z-40 px-4">
      <nav
        aria-label="Primary"
        className="mx-auto flex w-full max-w-4xl items-center gap-3 rounded-full border border-white/10 bg-[#111113]/75 px-4 py-2 shadow-lg shadow-black/30 backdrop-blur-md"
      >
        {/* Monogram */}
        <a
          href="#hero"
          onClick={(event) => {
            event.preventDefault();
            handleNavigate("hero");
          }}
          aria-label={`${personalInfo.name} — home`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-elevated text-sm font-bold text-ink transition-colors duration-150 hover:border-white/20"
        >
          <span className="metric">{monogram}</span>
        </a>

        {/* Desktop links with scroll-spy indicator */}
        <ul className="relative mx-auto hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <li key={link.id} className="relative">
                <a
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigate(link.id);
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative z-10 block rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? "text-ink"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="navIndicator"
                      transition={SPRING}
                      className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-elevated"
                      aria-hidden="true"
                    />
                  ) : null}
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={openPalette}
            aria-label={`Open command palette (${shortcutLabel})`}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-elevated/80 px-3 py-1.5 text-muted transition-colors duration-150 hover:border-white/20 hover:text-ink"
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />
            <kbd className="metric hidden text-[11px] sm:block">{shortcutLabel}</kbd>
          </button>

          <button
            type="button"
            onClick={openResume}
            className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] sm:flex"
          >
            Resume
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen((open) => !open)}
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-menu"
            aria-label={isDrawerOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted transition-colors duration-150 hover:text-ink md:hidden"
          >
            {isDrawerOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isDrawerOpen ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={SPRING}
            className="mx-auto mt-2 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#111113]/95 shadow-xl shadow-black/40 backdrop-blur-md md:hidden"
          >
            <ul className="flex flex-col p-2">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        handleNavigate(link.id);
                      }}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex items-center justify-between rounded-[10px] px-4 py-3 text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? "bg-elevated text-accent"
                          : "text-muted hover:bg-elevated/60 hover:text-ink"
                      }`}
                    >
                      {link.label}
                      {isActive ? (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                      ) : null}
                    </a>
                  </li>
                );
              })}
              <li className="mt-1 border-t border-hairline pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    openResume();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-4 py-3 text-sm font-semibold text-ink"
                >
                  Resume
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
