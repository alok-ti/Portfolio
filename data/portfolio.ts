/* ============================================================
 *  Centralized Portfolio Data — single source of truth
 * ------------------------------------------------------------
 *  Replace every `[YOUR ...]` placeholder with your real content.
 *  All UI sections read from this file — never hard-code content
 *  in components.
 * ============================================================ */

/* ------------------------------------------------------------
 *  Shared unions
 * ---------------------------------------------------------- */

export type ProjectCategory = "Full-Stack" | "Systems/Backend" | "AI/Tools";

export type EmploymentType =
  | "Internship"
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Freelance";

export type SkillCategory =
  | "Languages"
  | "Frontend & UI"
  | "Backend & Databases"
  | "Cloud & DevOps";

export type SocialPlatform = "GitHub" | "LinkedIn" | "X";

/* ------------------------------------------------------------
 *  Interfaces
 * ---------------------------------------------------------- */

export interface SocialLink {
  /** Platform key — later parts map this to an icon. */
  platform: SocialPlatform;
  /** Accessible link label. */
  label: string;
  url: string;
}

export interface PersonalInfo {
  name: string;
  /** The headline shown under/next to your name, e.g. "Software Engineer". */
  roleHeadline: string;
  /** Availability badge copy, e.g. "Open to SWE roles · Dec 2026". */
  availabilityStatus: string;
  /** City / region, e.g. "Indore, India". */
  location: string;
  /** 1–2 sentences: what you build and what drives you. */
  shortBio: string;
  /** Your engineering philosophy — one line the `whoami` command prints. */
  philosophy: string;
  email: string;
  /** Absolute URL to your resume PDF. */
  resumeUrl: string;
  socials: SocialLink[];
}

export interface ArchitectureLayer {
  id: string;
  /** Layer label, e.g. "Frontend", "API / Gateway", "Database / Cache". */
  layer: string;
  /** What this layer does and how it is engineered. */
  description: string;
  /** Technologies used at this layer. */
  tech: string[];
}

export interface Project {
  id: string;
  title: string;
  /** Year badge, e.g. "2025". */
  year: string;
  category: ProjectCategory;
  /** One line: what the product is and who it serves. */
  summary: string;
  /** The real pain point or technical challenge this solves. */
  problem: string;
  /** Key architectural decisions and why they were made. */
  architecture: string;
  /** System architecture layers, front to back (Frontend -> API -> Database). */
  architectureLayers: ArchitectureLayer[];
  /** A hard metric, e.g. "p95 latency 800ms -> 180ms". */
  engineeringImpact: string;
  /** The 2–3 hardest problems you solved on this build. */
  challenges: string[];
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  employmentType: EmploymentType;
  /** e.g. "Jun 2025 — Aug 2025" or "2024 — Present". */
  period: string;
  /** "Remote" or "City, Country". */
  location: string;
  /** 2–4 outcome-oriented bullets — what you did and what changed. */
  highlights: string[];
  techStack: string[];
}

export interface SkillGroup {
  category: SkillCategory;
  skills: string[];
}

/* ------------------------------------------------------------
 *  Personal info
 * ---------------------------------------------------------- */

export const personalInfo: PersonalInfo = {
  name: "[YOUR NAME]",
  roleHeadline: "[YOUR ROLE HEADLINE]",
  availabilityStatus: "[YOUR AVAILABILITY STATUS]",
  location: "[YOUR LOCATION]",
  shortBio: "[YOUR SHORT BIO]",
  philosophy: "[YOUR ENGINEERING PHILOSOPHY]",
  email: "[YOUR EMAIL]",
  resumeUrl: "[YOUR RESUME URL]",
  socials: [
    {
      platform: "GitHub",
      label: "GitHub",
      url: "[YOUR GITHUB URL]",
    },
    {
      platform: "LinkedIn",
      label: "LinkedIn",
      url: "[YOUR LINKEDIN URL]",
    },
    {
      platform: "X",
      label: "X (Twitter)",
      url: "[YOUR X / TWITTER URL]",
    },
  ],
};

/* ------------------------------------------------------------
 *  Featured projects — 4 entries
 * ---------------------------------------------------------- */

export const projects: Project[] = [
  {
    id: "project-1",
    title: "[YOUR PROJECT TITLE]",
    year: "[YOUR YEAR]",
    category: "Full-Stack",
    summary: "[YOUR ONE-LINE SUMMARY]",
    problem: "[YOUR PROBLEM STATEMENT]",
    architecture: "[YOUR ARCHITECTURE]",
    architectureLayers: [
      {
        id: "project-1-layer-1",
        layer: "Frontend",
        description: "[YOUR FRONTEND LAYER — what it renders and how]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-1-layer-2",
        layer: "API / Gateway",
        description: "[YOUR API LAYER — routing, auth, validation]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-1-layer-3",
        layer: "Database / Cache",
        description: "[YOUR DATA LAYER — storage, caching, migrations]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
    ],
    engineeringImpact: "[YOUR IMPACT METRIC]",
    challenges: [
      "[YOUR CHALLENGE #1]",
      "[YOUR CHALLENGE #2]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]", "[YOUR TECH #3]"],
    liveUrl: "[YOUR LIVE URL]",
    githubUrl: "[YOUR GITHUB URL]",
  },
  {
    id: "project-2",
    title: "[YOUR PROJECT TITLE]",
    year: "[YOUR YEAR]",
    category: "Systems/Backend",
    summary: "[YOUR ONE-LINE SUMMARY]",
    problem: "[YOUR PROBLEM STATEMENT]",
    architecture: "[YOUR ARCHITECTURE]",
    architectureLayers: [
      {
        id: "project-2-layer-1",
        layer: "Frontend",
        description: "[YOUR FRONTEND LAYER — what it renders and how]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-2-layer-2",
        layer: "API / Gateway",
        description: "[YOUR API LAYER — routing, auth, validation]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-2-layer-3",
        layer: "Database / Cache",
        description: "[YOUR DATA LAYER — storage, caching, migrations]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
    ],
    engineeringImpact: "[YOUR IMPACT METRIC]",
    challenges: [
      "[YOUR CHALLENGE #1]",
      "[YOUR CHALLENGE #2]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]", "[YOUR TECH #3]"],
    liveUrl: "[YOUR LIVE URL]",
    githubUrl: "[YOUR GITHUB URL]",
  },
  {
    id: "project-3",
    title: "[YOUR PROJECT TITLE]",
    year: "[YOUR YEAR]",
    category: "AI/Tools",
    summary: "[YOUR ONE-LINE SUMMARY]",
    problem: "[YOUR PROBLEM STATEMENT]",
    architecture: "[YOUR ARCHITECTURE]",
    architectureLayers: [
      {
        id: "project-3-layer-1",
        layer: "Frontend",
        description: "[YOUR FRONTEND LAYER — what it renders and how]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-3-layer-2",
        layer: "API / Gateway",
        description: "[YOUR API LAYER — routing, auth, validation]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-3-layer-3",
        layer: "Database / Cache",
        description: "[YOUR DATA LAYER — storage, caching, migrations]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
    ],
    engineeringImpact: "[YOUR IMPACT METRIC]",
    challenges: [
      "[YOUR CHALLENGE #1]",
      "[YOUR CHALLENGE #2]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]", "[YOUR TECH #3]"],
    liveUrl: "[YOUR LIVE URL]",
    githubUrl: "[YOUR GITHUB URL]",
  },
  {
    id: "project-4",
    title: "[YOUR PROJECT TITLE]",
    year: "[YOUR YEAR]",
    category: "Full-Stack",
    summary: "[YOUR ONE-LINE SUMMARY]",
    problem: "[YOUR PROBLEM STATEMENT]",
    architecture: "[YOUR ARCHITECTURE]",
    architectureLayers: [
      {
        id: "project-4-layer-1",
        layer: "Frontend",
        description: "[YOUR FRONTEND LAYER — what it renders and how]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-4-layer-2",
        layer: "API / Gateway",
        description: "[YOUR API LAYER — routing, auth, validation]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
      {
        id: "project-4-layer-3",
        layer: "Database / Cache",
        description: "[YOUR DATA LAYER — storage, caching, migrations]",
        tech: ["[YOUR LAYER TECH #1]", "[YOUR LAYER TECH #2]"],
      },
    ],
    engineeringImpact: "[YOUR IMPACT METRIC]",
    challenges: [
      "[YOUR CHALLENGE #1]",
      "[YOUR CHALLENGE #2]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]", "[YOUR TECH #3]"],
    liveUrl: "[YOUR LIVE URL]",
    githubUrl: "[YOUR GITHUB URL]",
  },
];

/* ------------------------------------------------------------
 *  Experience / internships timeline
 * ---------------------------------------------------------- */

export const experience: ExperienceItem[] = [
  {
    id: "experience-1",
    role: "[YOUR ROLE]",
    company: "[YOUR COMPANY]",
    employmentType: "Internship",
    period: "[YOUR PERIOD]",
    location: "[YOUR LOCATION / REMOTE]",
    highlights: [
      "[YOUR HIGHLIGHT — what you did and what changed]",
      "[YOUR HIGHLIGHT]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]"],
  },
  {
    id: "experience-2",
    role: "[YOUR ROLE]",
    company: "[YOUR COMPANY]",
    employmentType: "Internship",
    period: "[YOUR PERIOD]",
    location: "[YOUR LOCATION / REMOTE]",
    highlights: [
      "[YOUR HIGHLIGHT — what you did and what changed]",
      "[YOUR HIGHLIGHT]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]"],
  },
  {
    id: "experience-3",
    role: "[YOUR ROLE]",
    company: "[YOUR COMPANY]",
    employmentType: "Full-time",
    period: "[YOUR PERIOD]",
    location: "[YOUR LOCATION / REMOTE]",
    highlights: [
      "[YOUR HIGHLIGHT — what you did and what changed]",
      "[YOUR HIGHLIGHT]",
    ],
    techStack: ["[YOUR TECH #1]", "[YOUR TECH #2]"],
  },
];

/* ------------------------------------------------------------
 *  Technical skills — categorized
 * ---------------------------------------------------------- */

export const skillGroups: SkillGroup[] = [
  {
    category: "Languages",
    skills: [
      "[YOUR LANGUAGE #1]",
      "[YOUR LANGUAGE #2]",
      "[YOUR LANGUAGE #3]",
      "[YOUR LANGUAGE #4]",
    ],
  },
  {
    category: "Frontend & UI",
    skills: [
      "[YOUR SKILL #1]",
      "[YOUR SKILL #2]",
      "[YOUR SKILL #3]",
      "[YOUR SKILL #4]",
    ],
  },
  {
    category: "Backend & Databases",
    skills: [
      "[YOUR SKILL #1]",
      "[YOUR SKILL #2]",
      "[YOUR SKILL #3]",
      "[YOUR SKILL #4]",
    ],
  },
  {
    category: "Cloud & DevOps",
    skills: [
      "[YOUR SKILL #1]",
      "[YOUR SKILL #2]",
      "[YOUR SKILL #3]",
      "[YOUR SKILL #4]",
    ],
  },
];
