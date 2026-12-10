"use client";

import { motion } from "motion/react";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  experience,
  personalInfo,
  projects,
  skillGroups,
} from "@/data/portfolio";

/* ------------------------------------------------------------
 *  Types
 * ---------------------------------------------------------- */

type LineTone = "default" | "accent" | "muted" | "success" | "error";

interface TerminalLine {
  id: number;
  kind: "command" | "output";
  text: string;
  tone: LineTone;
}

interface CommandOutput {
  lines: Array<Pick<TerminalLine, "text" | "tone">>;
}

/* ------------------------------------------------------------
 *  Static command catalogue
 * ---------------------------------------------------------- */

const QUICK_COMMANDS = [
  "help",
  "whoami",
  "projects",
  "stack",
  "experience",
  "contact",
  "clear",
] as const;

const HELP_ENTRIES: Array<[string, string]> = [
  ["help", "Show this help message"],
  ["whoami", "Developer bio, philosophy, and location"],
  ["projects", "Featured projects with stack and impact"],
  ["stack", "Categorized technical skills"],
  ["experience", "Work & internship timeline"],
  ["contact", "Email and social links"],
  ["clear", "Clear terminal history"],
];

const WELCOME_LINES: Array<Pick<TerminalLine, "text" | "tone">> = [
  {
    text: "Interactive CLI — visitor session started.",
    tone: "accent",
  },
  {
    text: "Type `help` to see available commands.",
    tone: "muted",
  },
];

/* ------------------------------------------------------------
 *  Command implementations
 * ---------------------------------------------------------- */

function socialUrl(platform: string): string {
  return personalInfo.socials.find((social) => social.platform === platform)
    ?.url ?? "-";
}

function commandHelp(): CommandOutput {
  return {
    lines: [
      { text: "Available commands:", tone: "default" },
      ...HELP_ENTRIES.map(([name, description]) => ({
        text: `  ${name.padEnd(12, " ")}${description}`,
        tone: "muted" as const,
      })),
    ],
  };
}

function commandWhoami(): CommandOutput {
  return {
    lines: [
      { text: personalInfo.name, tone: "accent" },
      { text: personalInfo.roleHeadline, tone: "default" },
      { text: "", tone: "default" },
      { text: `bio        : ${personalInfo.shortBio}`, tone: "muted" },
      { text: `philosophy : ${personalInfo.philosophy}`, tone: "muted" },
      { text: `location   : ${personalInfo.location}`, tone: "muted" },
      { text: `status     : ${personalInfo.availabilityStatus}`, tone: "success" },
    ],
  };
}

function commandProjects(): CommandOutput {
  const lines: Array<Pick<TerminalLine, "text" | "tone">> = [];
  projects.forEach((project, index) => {
    lines.push(
      {
        text: `${index + 1}. ${project.title}  [${project.category}]`,
        tone: "accent",
      },
      { text: `   ${project.summary}`, tone: "default" },
      {
        text: `   stack  : ${project.techStack.join(" · ")}`,
        tone: "muted",
      },
      { text: `   impact : ${project.engineeringImpact}`, tone: "success" },
      {
        text: `   links  : ${project.liveUrl} | ${project.githubUrl}`,
        tone: "muted",
      },
    );
    if (index < projects.length - 1) lines.push({ text: "", tone: "default" });
  });
  return { lines };
}

function commandStack(): CommandOutput {
  const lines: Array<Pick<TerminalLine, "text" | "tone">> = [];
  skillGroups.forEach((group) => {
    lines.push({ text: group.category, tone: "accent" });
    group.skills.forEach((skill, index) => {
      const branch =
        index === group.skills.length - 1 ? "└──" : "├──";
      lines.push({ text: `${branch} ${skill}`, tone: "default" });
    });
    lines.push({ text: "", tone: "default" });
  });
  if (lines.length > 0 && lines[lines.length - 1]?.text === "") {
    lines.pop();
  }
  return { lines };
}

function commandExperience(): CommandOutput {
  const lines: Array<Pick<TerminalLine, "text" | "tone">> = [];
  experience.forEach((item, index) => {
    lines.push(
      {
        text: `${item.period}  ${item.role} @ ${item.company}`,
        tone: "accent",
      },
      {
        text: `   ${item.employmentType} · ${item.location}`,
        tone: "muted",
      },
      ...item.highlights.map((highlight) => ({
        text: `   - ${highlight}`,
        tone: "default" as const,
      })),
    );
    if (index < experience.length - 1) {
      lines.push({ text: "", tone: "default" });
    }
  });
  return { lines };
}

function commandContact(): CommandOutput {
  return {
    lines: [
      { text: `email    : ${personalInfo.email}`, tone: "default" },
      { text: `github   : ${socialUrl("GitHub")}`, tone: "muted" },
      { text: `linkedin : ${socialUrl("LinkedIn")}`, tone: "muted" },
      { text: `x        : ${socialUrl("X")}`, tone: "muted" },
    ],
  };
}

function commandNotFound(raw: string): CommandOutput {
  return {
    lines: [
      {
        text: `command not found: '${raw}'. Type 'help' for available commands.`,
        tone: "error",
      },
    ],
  };
}

function executeCommand(raw: string): CommandOutput | "clear" {
  const normalized = raw.trim().toLowerCase();
  switch (normalized) {
    case "help":
      return commandHelp();
    case "whoami":
      return commandWhoami();
    case "projects":
      return commandProjects();
    case "stack":
      return commandStack();
    case "experience":
      return commandExperience();
    case "contact":
      return commandContact();
    case "clear":
      return "clear";
    default:
      return commandNotFound(raw.trim());
  }
}

/* ------------------------------------------------------------
 *  Tone styling
 * ---------------------------------------------------------- */

const TONE_CLASSES: Record<LineTone, string> = {
  default: "text-ink",
  accent: "text-accent",
  muted: "text-muted",
  success: "text-emerald-400",
  error: "text-red-400",
};

/* ============================================================
 *  TerminalSection — interactive CLI widget
 * ============================================================ */

export function TerminalSection() {
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    WELCOME_LINES.map((line, index) => ({
      ...line,
      id: index,
      kind: "output" as const,
    })),
  );
  const [input, setInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const idCounter = useRef(WELCOME_LINES.length);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const scrollArea = scrollRef.current;
    if (scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;
  }, [lines]);

  const runCommand = useCallback((raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const echoId = ++idCounter.current;
    const result = executeCommand(trimmed);

    if (result === "clear") {
      setLines([]);
    } else {
      setLines((previous) => [
        ...previous,
        {
          id: echoId,
          kind: "command",
          text: trimmed,
          tone: "default",
        },
        ...result.lines.map((line) => ({
          ...line,
          id: ++idCounter.current,
          kind: "output" as const,
        })),
      ]);
    }

    setCommandHistory((previous) => [...previous, trimmed]);
    setHistoryIndex(null);
    setInput("");
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(input);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex =
        historyIndex === null
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex] ?? "");
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex] ?? "");
      }
    }
  };

  return (
    <section
      id="terminal"
      aria-labelledby="terminal-title"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
    >
      <h2
        id="terminal-title"
        className="text-sm font-semibold uppercase tracking-[0.14em] text-accent"
      >
        CLI Terminal
      </h2>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
        Interactive shell
      </p>

      {/* Quick-command chips */}
      <ul className="mt-8 flex flex-wrap gap-2" aria-label="Quick commands">
        {QUICK_COMMANDS.map((command) => (
          <li key={command}>
            <button
              type="button"
              onClick={() => runCommand(command)}
              className="metric rounded-full border border-white/10 bg-elevated px-3.5 py-1.5 text-xs text-muted transition-colors duration-150 hover:border-white/20 hover:text-ink"
            >
              {command}
            </button>
          </li>
        ))}
      </ul>

      {/* Terminal window */}
      <div className="crt-lines mt-4 overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl shadow-black/40">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-400/80" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-yellow-400/80" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" aria-hidden="true" />
          <span className="metric ml-2 text-xs text-muted">
            visitor@portfolio — zsh
          </span>
        </div>

        {/* Output */}
        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          data-lenis-prevent
          className="h-[380px] overflow-y-auto overscroll-contain px-5 py-4"
        >
          {lines.map((line) =>
            line.kind === "command" ? (
              <motion.p
                key={line.id}
                className="metric mt-3 break-words text-sm"
                initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.5 }}
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={{
                  duration: 0.32,
                  ease: [0.22, 1, 0.36, 1],
                  delay: line.id < 2 ? line.id * 0.3 : 0,
                }}
              >
                <span className="text-emerald-400">visitor@portfolio</span>
                <span className="text-ink">:~$</span>{" "}
                <span className="text-ink">{line.text}</span>
              </motion.p>
            ) : (
              <motion.p
                key={line.id}
                className={`metric whitespace-pre-wrap break-words text-sm leading-relaxed ${TONE_CLASSES[line.tone]}`}
                initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.5 }}
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={{
                  duration: 0.38,
                  ease: [0.22, 1, 0.36, 1],
                  delay: line.id < 2 ? line.id * 0.38 : 0,
                }}
              >
                {line.text || "\u00A0"}
              </motion.p>
            ),
          )}
        </div>

        {/* Input row */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-hairline px-5 py-4"
        >
          <label htmlFor="terminal-input" className="metric text-sm">
            <span className="text-emerald-400">visitor@portfolio</span>
            <span className="text-ink">:~$</span>
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command…"
            aria-label="Terminal command input"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="metric flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <kbd className="metric hidden rounded-[6px] border border-hairline px-2 py-0.5 text-[11px] text-muted sm:block">
            enter
          </kbd>
        </form>
      </div>
    </section>
  );
}
