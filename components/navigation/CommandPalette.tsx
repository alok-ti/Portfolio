"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Briefcase,
  Copy,
  Download,
  Globe,
  Layers,
  Search,
  Send,
  Sparkles,
  Terminal,
} from "lucide-react";
import { personalInfo } from "@/data/portfolio";
import { useToast } from "@/components/ui/Toast";
import { copyToClipboard } from "@/lib/clipboard";
import { useScrollToSection } from "@/components/providers/SmoothScrollProvider";

/* ------------------------------------------------------------
 *  Types
 * ---------------------------------------------------------- */

type CommandGroup = "Navigation" | "Quick Actions" | "Socials";

interface CommandAction {
  id: string;
  label: string;
  group: CommandGroup;
  /** Extra search terms matched against the query. */
  keywords: string;
  /** Right-aligned shortcut hint shown on the row. */
  hint?: string;
  icon: ReactNode;
  run: () => void | Promise<void>;
}

interface CommandPaletteContextValue {
  isOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  togglePalette: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(
  null,
);

const SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

const GROUP_ORDER: CommandGroup[] = ["Navigation", "Quick Actions", "Socials"];

/* ------------------------------------------------------------
 *  Context hook
 * ---------------------------------------------------------- */

export function useCommandPalette(): CommandPaletteContextValue {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error(
      "useCommandPalette must be used within <CommandPaletteProvider>",
    );
  }
  return context;
}

/* ------------------------------------------------------------
 *  Provider — owns open state + the global Cmd/Ctrl+K shortcut
 * ---------------------------------------------------------- */

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openPalette = useCallback(() => setIsOpen(true), []);
  const closePalette = useCallback(() => setIsOpen(false), []);
  const togglePalette = useCallback(() => setIsOpen((open) => !open), []);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        togglePalette();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePalette]);

  const value = useMemo<CommandPaletteContextValue>(
    () => ({ isOpen, openPalette, closePalette, togglePalette }),
    [isOpen, openPalette, closePalette, togglePalette],
  );

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {isOpen && <CommandPaletteModal onClose={closePalette} />}
      </AnimatePresence>
    </CommandPaletteContext.Provider>
  );
}

/* ------------------------------------------------------------
 *  Modal
 * ---------------------------------------------------------- */

function CommandPaletteModal({ onClose }: { onClose: () => void }) {
  const { showToast } = useToast();
  const scrollToSection = useScrollToSection();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  /* ---- Actions ---- */

  const actions = useMemo<CommandAction[]>(() => {
    const goTo = (sectionId: string) => () => {
      onClose();
      scrollToSection(sectionId);
    };

    const copyEmail = async () => {
      onClose();
      const copied = await copyToClipboard(personalInfo.email);
      if (copied) {
        showToast("Email copied to clipboard", "success");
      } else {
        showToast("Could not copy email", "error");
      }
    };

    const downloadResume = () => {
      onClose();
      window.open(personalInfo.resumeUrl, "_blank", "noopener,noreferrer");
    };

    const openSocial = (url: string) => () => {
      onClose();
      window.open(url, "_blank", "noopener,noreferrer");
    };

    return [
      /* Navigation */
      {
        id: "nav-hero",
        label: "Hero",
        group: "Navigation" as const,
        keywords: "home top intro about",
        icon: <Sparkles className="h-4 w-4" aria-hidden="true" />,
        run: goTo("hero"),
      },
      {
        id: "nav-projects",
        label: "Featured Projects",
        group: "Navigation" as const,
        keywords: "work portfolio case studies",
        icon: <Layers className="h-4 w-4" aria-hidden="true" />,
        run: goTo("projects"),
      },
      {
        id: "nav-experience",
        label: "Experience",
        group: "Navigation" as const,
        keywords: "timeline work internship career",
        icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
        run: goTo("experience"),
      },
      {
        id: "nav-skills",
        label: "Technical Arsenal",
        group: "Navigation" as const,
        keywords: "skills stack technologies tools",
        icon: <Globe className="h-4 w-4" aria-hidden="true" />,
        run: goTo("skills"),
      },
      {
        id: "nav-terminal",
        label: "CLI Terminal",
        group: "Navigation" as const,
        keywords: "terminal console shell command line",
        icon: <Terminal className="h-4 w-4" aria-hidden="true" />,
        run: goTo("terminal"),
      },
      {
        id: "nav-contact",
        label: "Contact",
        group: "Navigation" as const,
        keywords: "email reach hire touch",
        icon: <Send className="h-4 w-4" aria-hidden="true" />,
        run: goTo("contact"),
      },

      /* Quick Actions */
      {
        id: "action-copy-email",
        label: "Copy Email Address",
        group: "Quick Actions" as const,
        keywords: "mail clipboard copy",
        hint: "C",
        icon: <Copy className="h-4 w-4" aria-hidden="true" />,
        run: copyEmail,
      },
      {
        id: "action-resume",
        label: "Download Resume PDF",
        group: "Quick Actions" as const,
        keywords: "cv resume download pdf",
        icon: <Download className="h-4 w-4" aria-hidden="true" />,
        run: downloadResume,
      },
      {
        id: "action-terminal",
        label: "Open Interactive Terminal",
        group: "Quick Actions" as const,
        keywords: "terminal console cli open",
        hint: "T",
        icon: <Terminal className="h-4 w-4" aria-hidden="true" />,
        run: goTo("terminal"),
      },

      /* Socials */
      {
        id: "social-github",
        label: "Open GitHub",
        group: "Socials" as const,
        keywords: "github code repo social",
        icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
        run: openSocial(personalInfo.socials[0]?.url ?? "#"),
      },
      {
        id: "social-linkedin",
        label: "Open LinkedIn",
        group: "Socials" as const,
        keywords: "linkedin social professional",
        icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
        run: openSocial(personalInfo.socials[1]?.url ?? "#"),
      },
      {
        id: "social-x",
        label: "Open X / Twitter",
        group: "Socials" as const,
        keywords: "x twitter social",
        icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
        run: openSocial(personalInfo.socials[2]?.url ?? "#"),
      },
    ];
  }, [onClose, scrollToSection, showToast]);

  /* ---- Filtering ---- */

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (action) =>
        action.label.toLowerCase().includes(q) ||
        action.keywords.toLowerCase().includes(q) ||
        action.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  const groupedActions = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        items: filteredActions.filter((action) => action.group === group),
      })).filter((entry) => entry.items.length > 0),
    [filteredActions],
  );

  const flatActions = useMemo(
    () => groupedActions.flatMap((entry) => entry.items),
    [groupedActions],
  );

  /* ---- Lifecycle: autofocus, scroll lock, focus restore ---- */

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (activeIndex > flatActions.length - 1) {
      setActiveIndex(Math.max(0, flatActions.length - 1));
    }
  }, [activeIndex, flatActions.length]);

  /* ---- Keyboard model ---- */

  const executeActive = useCallback(() => {
    const action = flatActions[activeIndex];
    if (action) void action.run();
  }, [activeIndex, flatActions]);

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) =>
          flatActions.length === 0 ? 0 : (index + 1) % flatActions.length,
        );
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) =>
          flatActions.length === 0
            ? 0
            : (index - 1 + flatActions.length) % flatActions.length,
        );
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(Math.max(0, flatActions.length - 1));
        break;
      case "Enter":
        event.preventDefault();
        executeActive();
        break;
      case "Escape":
        event.preventDefault();
        onClose();
        break;
      case "Tab": {
        // Keep keyboard focus inside the dialog while it is open.
        const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables || focusables.length === 0) break;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) break;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        break;
      }
      default:
        break;
    }
  };

  /* ---- Render ---- */

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handlePanelKeyDown}
        initial={{ opacity: 0, y: -12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.97 }}
        transition={SPRING}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#111113]/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
      >
        {/* Search row */}
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type a command or search…"
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
          <kbd className="metric hidden rounded-[6px] border border-hairline bg-surface px-2 py-0.5 text-[11px] text-muted sm:block">
            esc
          </kbd>
        </div>

        {/* Results */}
        <div
          id="command-list"
          role="listbox"
          aria-label="Command results"
          className="max-h-[min(55vh,380px)] overflow-y-auto overscroll-contain p-2"
          data-lenis-prevent
        >
          {groupedActions.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted">
              No results found for “{query}”
            </p>
          ) : (
            groupedActions.map((entry) => (
              <div key={entry.group} role="group" aria-label={entry.group}>
                <p className="px-3 pb-1.5 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {entry.group}
                </p>
                <ul>
                  {entry.items.map((action) => {
                    const index = flatActions.indexOf(action);
                    const isActive = index === activeIndex;
                    return (
                      <li key={action.id} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseMove={() => setActiveIndex(index)}
                          onClick={() => void action.run()}
                          tabIndex={-1}
                          className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors duration-100 ${
                            isActive
                              ? "bg-elevated text-ink"
                              : "text-muted hover:bg-elevated/60 hover:text-ink"
                          }`}
                        >
                          <span
                            className={isActive ? "text-accent" : "text-muted"}
                            aria-hidden="true"
                          >
                            {action.icon}
                          </span>
                          <span className="flex-1 truncate">{action.label}</span>
                          {action.hint ? (
                            <kbd className="metric rounded-[6px] border border-hairline px-1.5 py-0.5 text-[11px] text-muted">
                              {action.hint}
                            </kbd>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center gap-4 border-t border-hairline px-4 py-2.5">
          <span className="metric flex items-center gap-1.5 text-[11px] text-muted">
            <kbd className="rounded-[5px] border border-hairline px-1.5 py-0.5">↑</kbd>
            <kbd className="rounded-[5px] border border-hairline px-1.5 py-0.5">↓</kbd>
            navigate
          </span>
          <span className="metric flex items-center gap-1.5 text-[11px] text-muted">
            <kbd className="rounded-[5px] border border-hairline px-1.5 py-0.5">↵</kbd>
            select
          </span>
          <span className="metric flex items-center gap-1.5 text-[11px] text-muted">
            <kbd className="rounded-[5px] border border-hairline px-1.5 py-0.5">esc</kbd>
            close
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
