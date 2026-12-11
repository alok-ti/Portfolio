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
  "neofetch",
  "projects",
  "stack",
  "experience",
  "contact",
  "site",
  "clear",
] as const;

const HELP_ENTRIES: Array<[string, string]> = [
  ["help", "Show this help message"],
  ["whoami", "My full profile — bio, philosophy, contact"],
  ["neofetch", "Your system & browser details (visitor)"],
  ["projects", "Featured projects with stack and impact"],
  ["project <name>", "Full case study for one project"],
  ["stack", "Categorized technical skills"],
  ["experience", "Work & internship timeline"],
  ["contact", "Email and social links"],
  ["site", "This site — sections, design & tech"],
  ["date", "Your local date, time & timezone"],
  ["resume", "Open my resume"],
  ["clear", "Clear terminal history"],
];

const WELCOME_LINES: Array<Pick<TerminalLine, "text" | "tone">> = [
  {
    text: "Interactive CLI — visitor session started.",
    tone: "accent",
  },
  {
    text: "Type `neofetch` for your system details, `help` for everything else.",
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
        text: `  ${name.padEnd(16, " ")}${description}`,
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
      { text: `email      : ${personalInfo.email}`, tone: "default" },
      { text: `resume     : ${personalInfo.resumeUrl}`, tone: "muted" },
      { text: `github     : ${socialUrl("GitHub")}`, tone: "muted" },
      { text: `linkedin   : ${socialUrl("LinkedIn")}`, tone: "muted" },
      { text: `x          : ${socialUrl("X")}`, tone: "muted" },
    ],
  };
}

/* ------------------------------------------------------------
 *  Visitor & system introspection (client-side runtime data)
 * ---------------------------------------------------------- */

interface NavigatorWithExtras extends Navigator {
  deviceMemory?: number;
  connection?: { effectiveType?: string };
}

function parseUserAgent(): { os: string; browser: string } {
  const ua = navigator.userAgent;
  let os = "Unknown OS";
  if (/Windows NT/.test(ua)) os = "Windows";
  else if (/Android/.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/.test(ua)) os = "iOS / iPadOS";
  else if (/Mac OS X/.test(ua)) os = "macOS";
  else if (/Linux/.test(ua)) os = "Linux";

  const edge = ua.match(/Edg\/([\d.]+)/);
  const chrome = ua.match(/Chrome\/([\d.]+)/);
  const firefox = ua.match(/Firefox\/([\d.]+)/);
  const safari = ua.match(/Version\/([\d.]+).*Safari/);
  const major = (match: RegExpMatchArray | null): string =>
    match?.[1]?.split(".")[0] ?? "";
  let browser = "Unknown browser";
  if (edge) browser = `Edge ${major(edge)}`;
  else if (chrome) browser = `Chrome ${major(chrome)}`;
  else if (firefox) browser = `Firefox ${major(firefox)}`;
  else if (safari) browser = `Safari ${major(safari)}`;
  return { os, browser };
}

function gpuRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");
    if (!gl) return "unavailable";
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      return String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
    }
    return "masked by browser";
  } catch {
    return "unavailable";
  }
}

function commandNeofetch(): CommandOutput {
  const nav = navigator as NavigatorWithExtras;
  const { os, browser } = parseUserAgent();
  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "unknown";
  const offsetMinutes = -new Date().getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const offsetHours = String(
    Math.floor(Math.abs(offsetMinutes) / 60),
  ).padStart(2, "0");
  const offsetRemainder = String(Math.abs(offsetMinutes) % 60).padStart(2, "0");

  const rows: Array<[string, string]> = [
    ["user", `visitor @ ${window.location.host || "portfolio"}`],
    ["os", os],
    ["browser", browser],
    ["gpu", gpuRenderer()],
    [
      "resolution",
      `${window.screen.width}x${window.screen.height} @${window.devicePixelRatio}x`,
    ],
    ["viewport", `${window.innerWidth}x${window.innerHeight}`],
    ["cpu threads", `${nav.hardwareConcurrency ?? "n/a"}`],
    ["memory", nav.deviceMemory ? `${nav.deviceMemory} GB (approx)` : "n/a"],
    ["languages", (nav.languages ?? []).join(", ") || nav.language],
    ["timezone", `${timezone} (UTC${sign}${offsetHours}:${offsetRemainder})`],
    ["local time", new Date().toLocaleString()],
    ["connection", nav.connection?.effectiveType ?? "n/a"],
    ["network", nav.onLine ? "online" : "offline"],
    [
      "touch",
      "ontouchstart" in window || nav.maxTouchPoints > 0 ? "yes" : "no",
    ],
    ["cookies", nav.cookieEnabled ? "enabled" : "disabled"],
    ["color depth", `${window.screen.colorDepth}-bit`],
    ["referrer", document.referrer || "direct / bookmark"],
  ];

  return {
    lines: [
      { text: "visitor system report", tone: "accent" },
      { text: "─".repeat(48), tone: "muted" },
      ...rows.map(([label, value]) => ({
        text: `${label.padEnd(12, " ")}: ${value}`,
        tone: "default" as const,
      })),
      {
        text: `${"user agent".padEnd(12, " ")}: ${nav.userAgent}`,
        tone: "muted" as const,
      },
    ],
  };
}

function commandProject(query: string): CommandOutput {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return {
      lines: [
        { text: "usage: project <name | number>", tone: "muted" },
        { text: "", tone: "default" },
        ...projects.map((project, index) => ({
          text: `  ${index + 1}. ${project.title}`,
          tone: "default" as const,
        })),
      ],
    };
  }

  const project =
    projects.find((_candidate, index) => String(index + 1) === needle) ??
    projects.find(
      (candidate) =>
        candidate.id === needle ||
        candidate.title.toLowerCase().includes(needle) ||
        candidate.category.toLowerCase() === needle,
    );

  if (!project) {
    return {
      lines: [
        {
          text: `project not found: '${query.trim()}'. Try \`projects\` to list them.`,
          tone: "error",
        },
      ],
    };
  }

  return {
    lines: [
      { text: project.title, tone: "accent" },
      { text: `${project.category} · ${project.year}`, tone: "muted" },
      { text: "", tone: "default" },
      { text: project.summary, tone: "default" },
      { text: "", tone: "default" },
      { text: `problem      : ${project.problem}`, tone: "default" },
      { text: `architecture : ${project.architecture}`, tone: "default" },
      { text: "", tone: "default" },
      { text: "system layers:", tone: "accent" },
      ...project.architectureLayers.map((layer) => ({
        text: `  → ${layer.layer.padEnd(16, " ")}${layer.description} [${layer.tech.join(", ")}]`,
        tone: "muted" as const,
      })),
      { text: "", tone: "default" },
      { text: `impact       : ${project.engineeringImpact}`, tone: "success" },
      { text: "challenges & trade-offs:", tone: "accent" },
      ...project.challenges.map((challenge, index) => ({
        text: `  ${index + 1}. ${challenge}`,
        tone: "default" as const,
      })),
      { text: "", tone: "default" },
      { text: `stack        : ${project.techStack.join(" · ")}`, tone: "muted" },
      { text: `live         : ${project.liveUrl}`, tone: "muted" },
      { text: `source       : ${project.githubUrl}`, tone: "muted" },
    ],
  };
}

function commandSite(): CommandOutput {
  return {
    lines: [
      { text: "portfolio site — technical sheet", tone: "accent" },
      { text: "─".repeat(48), tone: "muted" },
      {
        text: "sections    : hero · projects · experience · skills · terminal · contact",
        tone: "default",
      },
      {
        text: "frontend    : Next.js · React · TypeScript · Tailwind CSS v4 · Motion · Lenis",
        tone: "default",
      },
      {
        text: "design      : Midnight Navy — bg #020C1B · surface #0A192F · accent #64FFDA",
        tone: "default",
      },
      {
        text: "motion      : enter (0.22,1,0.36,1) · 150/300/600ms · stagger 60ms",
        tone: "muted",
      },
      {
        text: "features    : ⌘K palette · spotlight bento · case-study drawer · scroll beam · 3D wireframe VFX",
        tone: "default",
      },
      {
        text: "backend     : docmind · modelforge · visionqc · fincast — see backend/README.md",
        tone: "default",
      },
      {
        text: "a11y        : skip link · visible focus rings · reduced-motion · aria-live terminal",
        tone: "muted",
      },
    ],
  };
}

function commandDate(): CommandOutput {
  const now = new Date();
  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "unknown";
  return {
    lines: [
      { text: `local time : ${now.toLocaleString()}`, tone: "default" },
      { text: `timezone   : ${timezone}`, tone: "muted" },
      { text: `utc        : ${now.toUTCString()}`, tone: "muted" },
      { text: `unix (ms)  : ${now.getTime()}`, tone: "muted" },
    ],
  };
}

function commandResume(): CommandOutput {
  try {
    window.open(personalInfo.resumeUrl, "_blank", "noopener,noreferrer");
  } catch {
    /* Popup blocked — the URL is printed below either way. */
  }
  return {
    lines: [
      { text: `resume : ${personalInfo.resumeUrl}`, tone: "accent" },
      { text: "opening in a new tab…", tone: "muted" },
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
  const trimmed = raw.trim();
  const normalized = trimmed.toLowerCase();
  const spaceIndex = normalized.indexOf(" ");
  const command =
    spaceIndex === -1 ? normalized : normalized.slice(0, spaceIndex);
  const argument =
    spaceIndex === -1 ? "" : trimmed.slice(trimmed.indexOf(" ") + 1);

  switch (command) {
    case "help":
      return commandHelp();
    case "whoami":
    case "about":
      return commandWhoami();
    case "neofetch":
    case "sysinfo":
    case "system":
    case "visitor":
      return commandNeofetch();
    case "projects":
      return commandProjects();
    case "project":
    case "p":
      return commandProject(argument);
    case "stack":
      return commandStack();
    case "experience":
      return commandExperience();
    case "contact":
      return commandContact();
    case "site":
    case "status":
      return commandSite();
    case "date":
    case "time":
      return commandDate();
    case "resume":
      return commandResume();
    case "clear":
      return "clear";
    default:
      return commandNotFound(trimmed);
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
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="h-px flex-1 bg-hairline-hover" />
        <h2
          id="terminal-title"
          className="flex shrink-0 items-center gap-2.5 text-2xl font-bold tracking-tight text-ink md:text-3xl"
        >
          <span className="font-mono text-xl text-accent md:text-2xl">04.</span>
          Interactive Shell
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-hairline-hover" />
      </div>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-muted">
        A live CLI over my portfolio data — system reports, case studies, and
        project deep dives.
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
