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
  | "AI / ML"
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
  /** Big hero tagline, e.g. "I build ML systems that ship." */
  heroTagline: string;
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
  /** Static screenshot path (public/), prefixed with basePath at render. */
  imageUrl: string;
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
  name: "Alok Tiwari",
  roleHeadline: "AI/ML Engineer",
  heroTagline: "I build ML systems that ship.",
  availabilityStatus: "Available for AI/ML Engineering Roles",
  location: "Indore, India",
  shortBio:
    "AI/ML engineer building end-to-end machine learning systems — data pipelines, model training, and production inference that holds up under real traffic. I optimize for models that survive contact with production: grounded evaluations, honest metrics, and latency budgets that stick.",
  philosophy:
    "Models are easy — the reliable systems around them are hard. I build the boring infrastructure that makes intelligence shippable.",
  email: "hello@aloktiwari.dev",
  resumeUrl: "/resume.pdf",
  socials: [
    {
      platform: "GitHub",
      label: "GitHub",
      url: "https://github.com/alok-ti",
    },
    {
      platform: "LinkedIn",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/alok-tiwari",
    },
    {
      platform: "X",
      label: "X (Twitter)",
      url: "https://x.com/alok_tiwari",
    },
  ],
};

/* ------------------------------------------------------------
 *  Featured projects — 4 entries
 * ---------------------------------------------------------- */

export const projects: Project[] = [
  {
    id: "project-1",
    title: "DocMind — RAG Document Intelligence",
    year: "2026",
    category: "AI/Tools",
    summary:
      "Retrieval-augmented assistant that answers questions over 50k+ internal documents with cited, grounded responses.",
    problem:
      "Support teams lost hours digging through scattered wikis and PDFs; keyword search missed context, and uncited AI answers eroded trust.",
    architecture:
      "Hybrid retrieval pipeline: semantic vector search over chunked documents with BM25 fallback, cross-encoder reranking, and citation-locked generation so every claim maps back to a source span.",
    architectureLayers: [
      {
        id: "project-1-layer-1",
        layer: "Frontend",
        description:
          "Streaming chat UI with inline citations and source previews.",
        tech: ["Next.js", "React", "TypeScript"],
      },
      {
        id: "project-1-layer-2",
        layer: "API / Gateway",
        description:
          "FastAPI orchestration — auth, rate limiting, and the retrieve → rerank → generate pipeline.",
        tech: ["FastAPI", "LangChain"],
      },
      {
        id: "project-1-layer-3",
        layer: "Database / Cache",
        description:
          "Vector store for embeddings, Postgres for document metadata, Redis for hot-context caching.",
        tech: ["pgvector", "PostgreSQL", "Redis"],
      },
    ],
    engineeringImpact: "87% grounded-answer accuracy · p95 latency 1.4s over 50k docs",
    challenges: [
      "Hallucination control — locked generation to retrieved spans and added cross-encoder reranking; traded some recall for trustworthy, citation-backed answers.",
      "Chunking strategy — settled on semantic section-splitting with 15% overlap after evals showed fixed-size chunks degraded multi-hop questions.",
    ],
    techStack: ["Python", "FastAPI", "LangChain", "pgvector", "Redis", "Next.js"],
    liveUrl: "https://docmind.vercel.app",
    githubUrl: "https://github.com/alok-ti/docmind",
    imageUrl: "/projects/docmind.png",
  },
  {
    id: "project-2",
    title: "ModelForge — End-to-End MLOps Platform",
    year: "2025",
    category: "Systems/Backend",
    summary:
      "MLOps platform that takes models from notebook to monitored production with reproducible pipelines and canary rollouts.",
    problem:
      "Models lived in notebooks, took days to deploy, and silently degraded once live — drift went unnoticed until business metrics slipped.",
    architecture:
      "Declarative pipelines: versioned data and features feed reproducible training runs, an MLflow registry gates promotion, and the serving layer supports canary deployments with live drift monitoring.",
    architectureLayers: [
      {
        id: "project-2-layer-1",
        layer: "Frontend",
        description:
          "Ops dashboard for pipeline runs, registry approvals, and drift alerts.",
        tech: ["React", "TypeScript"],
      },
      {
        id: "project-2-layer-2",
        layer: "API / Gateway",
        description:
          "Pipeline orchestration and model-registry APIs with canary rollout controls.",
        tech: ["FastAPI", "MLflow"],
      },
      {
        id: "project-2-layer-3",
        layer: "Database / Cache",
        description:
          "Artifact store for model binaries, Postgres for run metadata, Prometheus for live serving metrics.",
        tech: ["PostgreSQL", "Prometheus", "Grafana"],
      },
    ],
    engineeringImpact: "Deploy time 3 days → 40 min · drift alerts caught 4 silent regressions",
    challenges: [
      "Training/serving skew — pinned preprocessing as a shared, versioned artifact; accepted slightly slower deploys for identical train-serve transforms.",
      "Retraining triggers — chose scheduled plus drift-triggered hybrid over pure event-driven, trading some freshness for predictable GPU spend.",
    ],
    techStack: ["Python", "MLflow", "Airflow", "Docker", "FastAPI", "AWS"],
    liveUrl: "https://modelforge.vercel.app",
    githubUrl: "https://github.com/alok-ti/modelforge",
    imageUrl: "/projects/modelforge.png",
  },
  {
    id: "project-3",
    title: "VisionQC — Real-Time Defect Detection",
    year: "2025",
    category: "AI/Tools",
    summary:
      "Edge-first computer-vision system that detects manufacturing defects in real time at 45 FPS per line camera.",
    problem:
      "Manual quality inspection missed ~8% of defects at line speed, and cloud inference could not meet the 25ms-per-frame budget.",
    architecture:
      "Edge-first pipeline: a quantized detection model serves on-prem GPU boxes, with a thin control plane for hot model updates and a time-series store for defect analytics.",
    architectureLayers: [
      {
        id: "project-3-layer-1",
        layer: "Frontend",
        description:
          "Live line dashboard with defect heatmaps and a human-review workflow.",
        tech: ["React", "WebSockets"],
      },
      {
        id: "project-3-layer-2",
        layer: "API / Gateway",
        description:
          "ONNX/TensorRT inference service with model hot-swap endpoints and per-line routing.",
        tech: ["FastAPI", "TensorRT"],
      },
      {
        id: "project-3-layer-3",
        layer: "Database / Cache",
        description:
          "Time-series metrics for throughput and defect rates, Postgres for audit records.",
        tech: ["TimescaleDB", "PostgreSQL"],
      },
    ],
    engineeringImpact: "98.2% defect detection @ 45 FPS · inspection cost −60%",
    challenges: [
      "Severe class imbalance — synthetic augmentation plus hard-negative mining; traded longer training for rare-defect recall.",
      "Latency budget — INT8 quantization with selective FP16 fallback on thin defects, giving up ~0.4% accuracy to hold 25ms per frame.",
    ],
    techStack: ["Python", "PyTorch", "TensorRT", "ONNX", "FastAPI", "Docker"],
    liveUrl: "https://visionqc.vercel.app",
    githubUrl: "https://github.com/alok-ti/visionqc",
    imageUrl: "/projects/visionqc.png",
  },
  {
    id: "project-4",
    title: "FinCast — Demand Forecasting Engine",
    year: "2024",
    category: "Full-Stack",
    summary:
      "Forecasting engine that replaced spreadsheet guesswork with an ensemble of statistical and gradient-boosted models.",
    problem:
      "Manual forecasts erred ±35% SKU-wide, driving overstock on slow movers and stockouts during demand peaks.",
    architecture:
      "Hierarchical forecasting service: LightGBM and Prophet ensembles with backtest gating before promotion, served through an API that dashboards and inventory systems consume nightly.",
    architectureLayers: [
      {
        id: "project-4-layer-1",
        layer: "Frontend",
        description:
          "Forecast explorer with accuracy drill-downs and analyst override workflows.",
        tech: ["Next.js", "TypeScript"],
      },
      {
        id: "project-4-layer-2",
        layer: "API / Gateway",
        description:
          "Batch and on-demand forecasting API with backtest gates blocking bad model promotions.",
        tech: ["FastAPI", "LightGBM"],
      },
      {
        id: "project-4-layer-3",
        layer: "Database / Cache",
        description:
          "TimescaleDB for demand series history, Redis for forecast caching.",
        tech: ["TimescaleDB", "Redis"],
      },
    ],
    engineeringImpact: "MAPE 35% → 11% · inventory waste −22%",
    challenges: [
      "Cold-start SKUs — hierarchical reconciliation borrowed signal from category-level series; traded per-SKU independence for stabler sparse-SKU forecasts.",
      "Seasonality regime shifts — added change-point detection that resets windows early, accepting more retraining to stop stale-season errors.",
    ],
    techStack: ["Python", "LightGBM", "Prophet", "Next.js", "FastAPI", "TimescaleDB"],
    liveUrl: "https://fincast.vercel.app",
    githubUrl: "https://github.com/alok-ti/fincast",
    imageUrl: "/projects/fincast.png",
  },
];

/* ------------------------------------------------------------
 *  Experience / internships timeline
 * ---------------------------------------------------------- */

export const experience: ExperienceItem[] = [
  {
    id: "experience-1",
    role: "AI/ML Engineering Intern",
    company: "Orbit AI Labs",
    employmentType: "Internship",
    period: "Jun 2025 — Aug 2025",
    location: "Remote",
    highlights: [
      "Cut GPU inference cost 38% by introducing dynamic batching and INT8 quantization across the serving fleet with no measurable quality loss.",
      "Built an evaluation harness with grounded-answer scoring that lifted RAG accuracy from 72% to 87% on the internal eval set.",
    ],
    techStack: ["Python", "PyTorch", "FastAPI", "AWS"],
  },
  {
    id: "experience-2",
    role: "Machine Learning Intern",
    company: "Zentro Analytics",
    employmentType: "Internship",
    period: "Jan 2025 — Apr 2025",
    location: "Remote",
    highlights: [
      "Trained and shipped a churn-prediction model (AUC 0.91) now driving weekly retention campaigns across 120k+ users.",
      "Automated weekly retraining and drift monitoring, cutting model-maintenance toil from ~6 engineer-hours to under 30 minutes a week.",
    ],
    techStack: ["Python", "scikit-learn", "PostgreSQL", "Docker"],
  },
  {
    id: "experience-3",
    role: "Freelance ML Developer",
    company: "Independent",
    employmentType: "Freelance",
    period: "2024 — Present",
    location: "Indore, India",
    highlights: [
      "Delivered end-to-end ML systems for 5+ clients — computer-vision QC, demand forecasting, and document-intelligence pipelines.",
      "Designed data pipelines and FastAPI serving layers that hold p95 latency budgets under production traffic.",
    ],
    techStack: ["Python", "FastAPI", "PyTorch", "PostgreSQL"],
  },
];

/* ------------------------------------------------------------
 *  Technical skills — categorized
 * ---------------------------------------------------------- */

export const skillGroups: SkillGroup[] = [
  {
    category: "Languages",
    skills: ["Python", "C++", "SQL", "JavaScript"],
  },
  {
    category: "AI / ML",
    skills: ["PyTorch", "scikit-learn", "Hugging Face", "LangChain"],
  },
  {
    category: "Frontend & UI",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    category: "Backend & Databases",
    skills: ["FastAPI", "Node.js", "PostgreSQL", "Redis"],
  },
  {
    category: "Cloud & DevOps",
    skills: ["Docker", "AWS", "MLflow", "Kubernetes"],
  },
];

/* ------------------------------------------------------------
 *  Education & certifications
 * ---------------------------------------------------------- */

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  period: string;
  detail: string;
}

export const education: EducationItem[] = [
  {
    id: "edu-1",
    degree: "B.Tech, Computer Science & Engineering",
    school: "Medi-Caps University, Indore",
    period: "2020 — 2024",
    detail: "Focus: machine learning systems & distributed computing · CGPA 8.7/10",
  },
];

export const certifications: string[] = [
  "DeepLearning.AI — Machine Learning Specialization",
  "Google Cloud — Professional ML Engineer Path",
  "AWS Certified Cloud Practitioner",
  "Hugging Face — Transformers Fundamentals",
];
