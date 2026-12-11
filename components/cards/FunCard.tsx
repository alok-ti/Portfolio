"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { motion } from "motion/react";
import {
  personalInfo,
  projects,
  skillGroups,
} from "@/data/portfolio";

const EASE_ENTER = [0.22, 1, 0.36, 1] as const;

const PROMPT = "visitor@portfolio:~$";

const QUICK_COMMANDS = ["help", "whoami", "neofetch", "projects", "contact", "clear"];

/* ---------- Visitor system report (client-side only) ---------- */

function parseUserAgent(): {
  os: string;
  browser: string;
  device: string;
} {
  const ua = navigator.userAgent;
  const os =
    /Windows NT 10/.test(ua) ? "Windows 10/11"
    : /Mac OS X/.test(ua) ? "macOS"
    : /Android/.test(ua) ? "Android"
    : /iPhone|iPad/.test(ua) ? "iOS"
    : /Linux/.test(ua) ? "Linux"
    : "Unknown";
  const browser =
    /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /Chrome\//.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari"
    : /Firefox\//.test(ua) ? "Firefox"
    : "Unknown";
  const device = /Mobi|Android/.test(ua) ? "Mobile" : "Desktop";
  return { os, browser, device };
}

function gpuRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");
    if (!gl) return "unavailable";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const value = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      return typeof value === "string" ? value.slice(0, 60) : "unknown";
    }
    return "masked";
  } catch {
    return "unavailable";
  }
}

function neofetchLines(): string[] {
  const { os, browser, device } = parseUserAgent();
  const pad = (label: string) => label.padEnd(12, " ");
  return [
    `${pad("visitor")}guest@portfolio`,
    `${pad("os")}${os}`,
    `${pad("browser")}${browser} · ${device}`,
    `${pad("gpu")}${gpuRenderer()}`,
    `${pad("screen")}${window.screen.width}×${window.screen.height} @${window.devicePixelRatio}x`,
    `${pad("viewport")}${window.innerWidth}×${window.innerHeight}`,
    `${pad("cores")}${navigator.hardwareConcurrency ?? "?"} threads`,
    `${pad("memory")}${(navigator as { deviceMemory?: number }).deviceMemory ?? "?"} GB (approx)`,
    `${pad("language")}${navigator.language}`,
    `${pad("timezone")}${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
    `${pad("online")}${navigator.onLine ? "yes" : "no"}`,
    `${pad("touch")}${navigator.maxTouchPoints > 0 ? "yes" : "no"}`,
  ];
}

/* ---------- Deterministic contribution heatmap ---------- */

function Heatmap() {
  const cells = useMemo(
    () =>
      Array.from({ length: 26 * 7 }, (_, i) => {
        const h = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        return ((h - Math.floor(h)) * 0.85 + 0.05) * (i % 13 === 0 ? 1 : 0.72);
      }),
    [],
  );
  return (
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
          style={{ backgroundColor: `rgba(37, 99, 235, ${0.08 + level * 0.75})` }}
        />
      ))}
    </div>
  );
}

/* ---------- Compact terminal ---------- */

interface TermLine {
  kind: "in" | "out" | "accent";
  text: string;
}

function runCommand(raw: string): TermLine[] {
  const command = raw.trim().toLowerCase();
  const pad = (label: string) => label.padEnd(11, " ");

  if (command === "clear") return [];
  if (command === "help") {
    return [
      { kind: "out", text: `${pad("help")}show this list` },
      { kind: "out", text: `${pad("whoami")}short intro` },
      { kind: "out", text: `${pad("neofetch")}your system report` },
      { kind: "out", text: `${pad("projects")}built systems` },
      { kind: "out", text: `${pad("skills")}stack summary` },
      { kind: "out", text: `${pad("contact")}reach me` },
      { kind: "out", text: `${pad("clear")}reset terminal` },
    ];
  }
  if (command === "whoami" || command === "about") {
    return [
      { kind: "accent", text: `${personalInfo.name} — ${personalInfo.roleHeadline}` },
      { kind: "out", text: personalInfo.shortBio },
      { kind: "out", text: personalInfo.philosophy },
    ];
  }
  if (command === "neofetch") return neofetchLines().map((text) => ({ kind: "out" as const, text }));
  if (command === "projects" || command === "project") {
    return projects.map((project, index) => ({
      kind: "out" as const,
      text: `${index + 1}. ${project.title} — ${project.engineeringImpact}`,
    }));
  }
  if (command === "skills" || command === "stack") {
    return skillGroups.map((group) => ({
      kind: "out" as const,
      text: `${pad(group.category.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10))}${group.skills.join(", ")}`,
    }));
  }
  if (command === "contact" || command === "email") {
    return [
      { kind: "accent", text: personalInfo.email },
      { kind: "out", text: `Location: ${personalInfo.location}` },
    ];
  }
  return [
    {
      kind: "out",
      text: `command not found: ${raw.trim()} — type "help" for the list.`,
    },
  ];
}

function Terminal() {
  const [lines, setLines] = useState<TermLine[]>([
    { kind: "out", text: "Interactive terminal — type “help” for commands." },
  ]);
  const [value, setValue] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = outputRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  const execute = useCallback((raw: string) => {
    const input = raw.trim();
    if (!input) return;
    setLines((prev) =>
      input.toLowerCase() === "clear"
        ? []
        : [...prev, { kind: "in", text: input }, ...runCommand(input)],
    );
    setValue("");
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    execute(value);
  };

  return (
    <div className="rounded-[18px] border border-hairline bg-white/[0.82] backdrop-blur-[16px]">
      <div
        ref={outputRef}
        aria-label="Terminal output"
        aria-live="polite"
        className="max-h-56 space-y-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
      >
        {lines.map((line, index) => (
          <p
            key={index}
            className={
              line.kind === "in"
                ? "text-ink"
                : line.kind === "accent"
                  ? "font-medium text-accent"
                  : "text-muted"
            }
          >
            {line.kind === "in" ? (
              <>
                <span className="text-accent">{PROMPT}</span> {line.text}
              </>
            ) : (
              line.text
            )}
          </p>
        ))}
      </div>
      <form
        onSubmit={submit}
        className="flex items-center gap-2 border-t border-hairline px-4 py-2.5"
      >
        <span aria-hidden="true" className="shrink-0 font-mono text-xs text-accent">
          {PROMPT}
        </span>
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Terminal command input"
          placeholder="type a command..."
          className="min-h-[32px] flex-1 bg-transparent font-mono text-xs text-ink placeholder:text-muted focus:outline-none"
        />
      </form>
      <div className="flex flex-wrap gap-1.5 px-4 pb-3.5">
        {QUICK_COMMANDS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => execute(command)}
            className="rounded-full border border-hairline bg-surface px-2.5 py-1 font-mono text-[11px] text-muted transition-colors duration-micro hover:border-accent/40 hover:text-accent"
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * FunCard — the hands-on playground: a compact interactive terminal,
 * the commit-cadence heatmap, and a looping stack marquee.
 */
export default function FunCard() {
  const marqueeSkills = useMemo(
    () => skillGroups.flatMap((group) => group.skills),
    [],
  );

  return (
    <motion.section
      aria-label="Fun"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER, delay: 0.12 }}
      className="grid gap-4"
    >
      <Terminal />

      <div className="card-soft p-5 md:p-6">
        <h3 className="text-[15px] font-semibold text-ink">Commit activity</h3>
        <p className="mt-1 text-sm text-muted">
          Steady year-round cadence — a little progress most days.
        </p>
        <div className="mt-4">
          <Heatmap />
        </div>
      </div>

      <div className="card-soft marquee overflow-hidden p-5 md:p-6">
        <h3 className="text-[15px] font-semibold text-ink">The stack, on loop</h3>
        <div
          className="mt-4"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          }}
        >
          <div className="marquee-track flex w-max gap-2.5">
            {[...marqueeSkills, ...marqueeSkills].map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="pill-soft shrink-0 px-3.5 py-1.5 text-sm text-muted"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
