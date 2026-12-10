import { ArrowUpRight, Mail, MapPin, Terminal } from "lucide-react";
import {
  experience,
  personalInfo,
  projects,
  skillGroups,
} from "@/data/portfolio";

const tokenSwatches = [
  { name: "Background", value: "#09090B", className: "bg-background" },
  { name: "Surface", value: "#111113", className: "bg-surface" },
  { name: "Elevated", value: "#18181B", className: "bg-elevated" },
  { name: "Ink", value: "#FAFAFA", className: "bg-ink" },
  { name: "Muted", value: "#A1A1AA", className: "bg-muted" },
  { name: "Accent", value: "#6366F1", className: "bg-accent" },
];

export default function Home() {
  return (
    <main id="main" className="dot-grid">
      {/* ---------------- Hero ---------------- */}
      <section
        id="hero"
        className="mx-auto flex min-h-dvh w-full max-w-5xl scroll-mt-28 flex-col justify-center px-6 pb-24 pt-32"
      >
        <p className="mb-8 inline-flex items-center gap-2.5 self-start rounded-full border border-hairline bg-surface px-4 py-1.5 text-sm text-muted transition-colors duration-150 hover:border-hairline-hover">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="metric text-xs tracking-wide">
            {personalInfo.availabilityStatus}
          </span>
        </p>

        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl">
          {personalInfo.name}
          <span className="block text-muted">{personalInfo.roleHeadline}</span>
        </h1>

        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">
          {personalInfo.shortBio}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
            {personalInfo.location}
          </span>
          <a
            href={`mailto:${personalInfo.email}`}
            className="inline-flex items-center gap-2 transition-colors duration-150 hover:text-ink"
          >
            <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
            {personalInfo.email}
          </a>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${personalInfo.email}`}
            className="glow-accent inline-flex items-center gap-2 rounded-[8px] bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
          >
            Get in touch
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={personalInfo.resumeUrl}
            className="inline-flex items-center gap-2 rounded-[8px] border border-hairline bg-surface px-6 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-hairline-hover hover:bg-elevated"
          >
            Résumé
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <ul className="mt-10 flex flex-wrap gap-3">
          {personalInfo.socials.map((social) => (
            <li key={social.platform}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 py-2 text-sm text-muted transition-colors duration-150 hover:border-hairline-hover hover:bg-elevated hover:text-ink"
              >
                {social.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Projects ---------------- */}
      <section
        id="projects"
        aria-labelledby="projects-title"
        className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
      >
        <h2
          id="projects-title"
          className="text-sm font-semibold uppercase tracking-[0.14em] text-accent"
        >
          Featured Projects
        </h2>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          Selected engineering work
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <li
              key={project.id}
              className="group rounded-[12px] border border-hairline bg-surface p-6 transition-colors duration-150 hover:border-hairline-hover hover:bg-elevated"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-ink">
                  {project.title}
                </h3>
                <span className="metric rounded-full border border-hairline px-2.5 py-1 text-[11px] text-muted">
                  {project.category}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {project.summary}
              </p>
              <p className="metric mt-4 text-xs text-accent">
                {project.engineeringImpact}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Experience ---------------- */}
      <section
        id="experience"
        aria-labelledby="experience-title"
        className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
      >
        <h2
          id="experience-title"
          className="text-sm font-semibold uppercase tracking-[0.14em] text-accent"
        >
          Experience
        </h2>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          Internships &amp; timeline
        </p>
        <ol className="mt-10 space-y-4">
          {experience.map((item) => (
            <li
              key={item.id}
              className="rounded-[12px] border border-hairline bg-surface p-6 transition-colors duration-150 hover:border-hairline-hover"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-base font-semibold text-ink">
                  {item.role}
                  <span className="text-muted"> · {item.company}</span>
                </h3>
                <p className="metric text-xs text-muted">{item.period}</p>
              </div>
              <p className="metric mt-1 text-xs text-accent">
                {item.employmentType} · {item.location}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------- Skills ---------------- */}
      <section
        id="skills"
        aria-labelledby="skills-title"
        className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
      >
        <h2
          id="skills-title"
          className="text-sm font-semibold uppercase tracking-[0.14em] text-accent"
        >
          Technical Arsenal
        </h2>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          Skills &amp; stack
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <li
              key={group.category}
              className="rounded-[12px] border border-hairline bg-surface p-6"
            >
              <h3 className="text-sm font-semibold text-ink">{group.category}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill, skillIndex) => (
                  <li
                    key={`${group.category}-${skillIndex}`}
                    className="rounded-full border border-hairline bg-elevated px-3 py-1 text-xs text-muted"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Terminal ---------------- */}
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
        <div className="mt-10 overflow-hidden rounded-[12px] border border-hairline bg-surface">
          <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-red-400/80" aria-hidden="true" />
            <span className="h-3 w-3 rounded-full bg-yellow-400/80" aria-hidden="true" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" aria-hidden="true" />
            <span className="metric ml-2 text-xs text-muted">zsh — portfolio</span>
          </div>
          <div className="space-y-2 p-6">
            <p className="metric text-sm text-muted">
              <span className="text-accent">➜</span> whoami
            </p>
            <p className="metric text-sm text-ink">
              {personalInfo.name} — {personalInfo.roleHeadline}
            </p>
            <p className="metric text-sm text-muted">
              <span className="text-accent">➜</span> cat status.txt
            </p>
            <p className="metric text-sm text-ink">{personalInfo.availabilityStatus}</p>
            <p className="metric flex items-center gap-2 text-sm text-muted">
              <span className="text-accent">➜</span>
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="inline-block h-4 w-2 animate-pulse bg-accent/70" aria-hidden="true" />
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Contact ---------------- */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 py-24"
      >
        <h2
          id="contact-title"
          className="text-sm font-semibold uppercase tracking-[0.14em] text-accent"
        >
          Contact
        </h2>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          Let&apos;s build something
        </p>
        <div className="mt-10 rounded-[12px] border border-hairline bg-surface p-8">
          <p className="max-w-xl text-base leading-relaxed text-muted">
            Have a role, a project, or a hard problem worth solving? My inbox
            is open.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${personalInfo.email}`}
              className="glow-accent inline-flex items-center gap-2 rounded-[8px] bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {personalInfo.email}
            </a>
            <ul className="flex flex-wrap gap-3">
              {personalInfo.socials.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-elevated px-4 py-2 text-sm text-muted transition-colors duration-150 hover:border-hairline-hover hover:text-ink"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- Token strip ---------------- */}
      <section
        aria-label="Design system tokens"
        className="mx-auto w-full max-w-5xl px-6 pb-32"
      >
        <div className="rounded-[12px] border border-hairline bg-surface p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-sm font-semibold tracking-wide text-ink">
              Design System — Deep Obsidian
            </h2>
            <p className="metric text-xs text-muted">
              tailwind v4 · css-first · semantic tokens
            </p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {tokenSwatches.map((token) => (
              <li
                key={token.name}
                className="rounded-[8px] border border-hairline bg-elevated p-3 transition-colors duration-150 hover:border-hairline-hover"
              >
                <span
                  className={`block h-9 w-full rounded-[6px] border border-hairline ${token.className}`}
                  aria-hidden="true"
                />
                <span className="mt-2 block text-xs font-medium text-ink">
                  {token.name}
                </span>
                <span className="metric block text-[11px] text-muted">
                  {token.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
