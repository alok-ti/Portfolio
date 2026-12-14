/**
 * Universal search engine — the 4-layer answer pipeline.
 *
 * Layer 1: instant local + offline (greetings EN/Hinglish, portfolio KB
 *          with fuzzy keyword scoring, safe math parser, date/time).
 * Layer 2: zero-key live internet (Wikipedia OpenSearch + REST Summary,
 *          DuckDuckGo Instant Answer) with 5s AbortController timeouts.
 * Layer 3: optional AI hook — POSTs to NEXT_PUBLIC_ASK_ENDPOINT when the
 *          deploy configures one (keys stay server-side; see server/).
 * Layer 4: graceful fallback — never blank; external search chips.
 *
 * This module is self-contained (no imports) so its pure logic can be
 * unit-tested outside the browser build.
 */

export type Category = "me" | "projects" | "skills" | "fun" | "contact";
export type Source = "portfolio" | "web" | "offline" | "ai";

export type Intent =
  | "greeting"
  | "portfolio"
  | "math"
  | "units"
  | "currency"
  | "datetime"
  | "weather"
  | "define"
  | "who"
  | "compare"
  | "howto"
  | "package"
  | "code"
  | "news"
  | "papers"
  | "fun"
  | "general";

export interface WebResult {
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  thumbnail?: string;
}

export interface Suggestion {
  label: string;
}

/** Numbered reference for a source used in the synthesized answer. */
export interface Citation {
  index: number;
  title: string;
  url: string;
  sourceName: string;
}

/** Engine telemetry rendered as an "answer engine" footer. */
export interface AnswerMeta {
  intent: Intent;
  latencyMs: number;
  sources: string[];
}

export interface Answer {
  reply: string;
  source: Source;
  category?: Category;
  openResume?: boolean;
  web?: WebResult;
  /** All sources behind this answer (web fan-out + synthesis). */
  citations?: Citation[];
  meta?: AnswerMeta;
  suggestions?: Suggestion[];
  /** Fallback: render one-click external search chips for this query. */
  externalQuery?: string;
}

/* ============================================================
 * Answer cache — snappy repeats (memory + sessionStorage, 5 min)
 * ============================================================ */

const CACHE_TTL_MS = 5 * 60 * 1000;
const memoryCache = new Map<string, { answer: Answer; at: number }>();

function cacheGet(key: string): Answer | null {
  const hit = memoryCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.answer;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(`search:${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { answer: Answer; at: number };
        if (Date.now() - parsed.at < CACHE_TTL_MS) {
          memoryCache.set(key, parsed);
          return parsed.answer;
        }
      }
    } catch {
      // sessionStorage unavailable — memory cache still works.
    }
  }
  return null;
}

function cacheSet(key: string, answer: Answer): void {
  memoryCache.set(key, { answer, at: Date.now() });
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(
        `search:${key}`,
        JSON.stringify({ answer, at: Date.now() }),
      );
    } catch {
      // sessionStorage unavailable — memory cache still works.
    }
  }
}

/* ============================================================
 * Shared helpers
 * ============================================================ */

/** Normalize for matching: lowercase, strip punctuation, collapse letter runs. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+\-*/^().\s]/gu, " ")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  ms = 5000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}

/* ============================================================
 * Layer 1a — greetings & small talk (English + Hinglish)
 * ============================================================ */

const GREETINGS_EN = new Set([
  "hi",
  "helo",
  "hey",
  "yo",
  "sup",
  "whats up",
  "how are you",
  "how r u",
  "hows it going",
  "good morning",
  "good afternoon",
  "good evening",
  "good night",
  "gm",
  "gn",
  "bye",
  "see you",
  "thanks",
  "thank you",
  "please",
]);

const GREETINGS_HI = new Set([
  "namaste",
  "namaskar",
  "kaise ho",
  "kya haal",
  "kaisa hai",
  "kaisi ho",
  "sab badhiya",
  "theek hai",
  "haal chaal",
  "dhanyavad",
  "shukriya",
  "chalo",
  "arey",
  "arre",
  "batao",
]);

const DEFAULT_SUGGESTIONS: Suggestion[] = [
  { label: "What projects have you built?" },
  { label: "What's your tech stack?" },
  { label: "How can I contact you?" },
];

function matchGreeting(text: string): Answer | null {
  const norm = normalize(text);
  if (!norm || norm.split(" ").length > 4) return null;

  const isHindi = GREETINGS_HI.has(norm);
  const isEnglish = GREETINGS_EN.has(norm);
  if (!isHindi && !isEnglish) return null;

  if (norm.includes("thank") || norm.includes("dhanyavad") || norm.includes("shukriya")) {
    return {
      reply: isHindi
        ? "Aapka swagat hai! 😊 Aur kuch poochhna ho to batao."
        : "You're welcome! Always happy to help. 🙌",
      source: "portfolio",
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }
  if (norm === "bye" || norm.includes("see you") || norm.includes("good night") || norm === "gn") {
    return {
      reply: "Goodbye! Hope to connect soon. 👋",
      source: "portfolio",
      suggestions: [{ label: "How can I contact you?" }],
    };
  }
  if (norm.includes("morning")) {
    return {
      reply: "Good morning! ☀️ What can I help you with today?",
      source: "portfolio",
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }
  return {
    reply: isHindi
      ? "Namaste! 🙏 Main Alok ka portfolio assistant hoon — kuch bhi poochho, ya ye try karo:"
      : "Hey! 👋 I'm Alok's portfolio assistant — ask me anything, or start with one of these:",
    source: "portfolio",
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

/* ============================================================
 * Layer 1b — portfolio knowledge base (fuzzy keyword scoring)
 * ============================================================ */

interface KbEntry {
  category?: Category;
  openResume?: boolean;
  reply: string;
  keywords: string[];
}

const KB: KbEntry[] = [
  {
    category: "projects",
    reply: "Here are the systems I've built end to end — open any card for the full case study.",
    keywords: [
      "case study", "case studies", "projects", "project", "work", "built",
      "build", "shipped", "ship", "portfolio", "product", "app", "apps", "demo",
    ],
  },
  {
    category: "skills",
    reply: "This is the stack I reach for in production.",
    keywords: [
      "skills", "skill", "stack", "tech stack", "technology", "technologies",
      "tools", "tool", "language", "languages", "framework", "frameworks",
    ],
  },
  {
    category: "contact",
    reply: "Let's talk — my inbox is open.",
    keywords: [
      "contact", "email", "reach", "touch", "talk", "connect", "linkedin",
      "hire me", "hiring", "freelance", "available", "work with",
    ],
  },
  {
    category: "fun",
    reply: "Something a little more hands-on — try a command in the terminal.",
    keywords: [
      "fun", "terminal", "command", "cli", "play", "game", "easter",
      "neofetch", "hack",
    ],
  },
  {
    category: "me",
    openResume: true,
    reply: "Here's my background — my résumé is opening in a new tab too.",
    keywords: ["resume", "cv", "curriculum"],
  },
  {
    category: "me",
    reply: "A quick introduction — and where I've worked.",
    keywords: [
      "about", "who are you", "who are u", "who", "yourself", "bio", "story",
      "introduction", "experience", "background", "education", "journey",
      "career", "yourself", "your self", "kaise ho tum", "tell me about",
    ],
  },
  {
    category: undefined,
    reply: "You can ask me about: about · projects · skills · experience · resume · contact — or tap a pill below.",
    keywords: ["help", "what can you do", "options", "commands", "menu"],
  },
];

function matchLocal(text: string): Answer | null {
  const norm = ` ${normalize(text)} `;
  let best: { entry: KbEntry; score: number } | null = null;

  for (const entry of KB) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (norm.includes(` ${normalize(keyword)} `) || norm.includes(normalize(keyword))) {
        score += keyword.includes(" ") ? 2 : 1;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  if (!best) return null;
  const answer: Answer = {
    reply: best.entry.reply,
    source: "portfolio",
  };
  if (best.entry.category) answer.category = best.entry.category;
  if (best.entry.openResume) answer.openResume = true;
  return answer;
}

/* ============================================================
 * Layer 1c — safe math parser (strict tokenizer + recursive
 * descent; NEVER eval)
 * ============================================================ */

type Token =
  | { type: "num"; value: number }
  | { type: "op"; value: "+" | "-" | "*" | "/" | "^" }
  | { type: "lp" }
  | { type: "rp" };

function tokenizeMath(input: string): Token[] | null {
  const tokens: Token[] = [];
  let index = 0;
  while (index < input.length) {
    const char = input[index] ?? "";
    if (char === " ") {
      index += 1;
      continue;
    }
    if (char === "(") {
      tokens.push({ type: "lp" });
      index += 1;
      continue;
    }
    if (char === ")") {
      tokens.push({ type: "rp" });
      index += 1;
      continue;
    }
    if (char === "+" || char === "-" || char === "*" || char === "/" || char === "^") {
      tokens.push({ type: "op", value: char });
      index += 1;
      continue;
    }
    if (/[0-9.]/.test(char)) {
      let raw = "";
      while (index < input.length && /[0-9.]/.test(input[index] ?? "")) {
        raw += input[index];
        index += 1;
      }
      const value = Number(raw);
      if (!Number.isFinite(value)) return null;
      tokens.push({ type: "num", value });
      continue;
    }
    return null;
  }
  return tokens.length > 0 ? tokens : null;
}

function parseMathTokens(tokens: Token[]): number | null {
  let position = 0;

  const peek = (): Token | undefined => tokens[position];

  function parseExpression(): number | null {
    let left = parseTerm();
    while (left !== null) {
      const token = peek();
      if (token?.type === "op" && (token.value === "+" || token.value === "-")) {
        position += 1;
        const right = parseTerm();
        if (right === null) return null;
        left = token.value === "+" ? left + right : left - right;
      } else {
        return left;
      }
    }
    return null;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    while (left !== null) {
      const token = peek();
      if (token?.type === "op" && (token.value === "*" || token.value === "/")) {
        position += 1;
        const right = parseFactor();
        if (right === null) return null;
        if (token.value === "/" && right === 0) return null;
        left = token.value === "*" ? left * right : left / right;
      } else {
        return left;
      }
    }
    return null;
  }

  function parseFactor(): number | null {
    const base = parseUnary();
    if (base === null) return null;
    const token = peek();
    if (token?.type === "op" && token.value === "^") {
      position += 1;
      const exponent = parseFactor(); // right-associative
      if (exponent === null) return null;
      return base ** exponent;
    }
    return base;
  }

  function parseUnary(): number | null {
    const token = peek();
    if (token?.type === "op" && token.value === "-") {
      position += 1;
      const value = parseUnary();
      return value === null ? null : -value;
    }
    if (token?.type === "op" && token.value === "+") {
      position += 1;
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number | null {
    const token = peek();
    if (!token) return null;
    if (token.type === "num") {
      position += 1;
      return token.value;
    }
    if (token.type === "lp") {
      position += 1;
      const value = parseExpression();
      const closing = peek();
      if (closing?.type !== "rp") return null;
      position += 1;
      return value;
    }
    return null;
  }

  const result = parseExpression();
  if (result === null || position !== tokens.length) return null;
  return result;
}

const MATH_FILLER = /\b(what|whats|is|the|of|calculate|compute|solve|equals|equal|kitna|kya|hota|hoti|hai|answer|me|please|tell)\b/g;

function tryMath(text: string): string | null {
  const stripped = text
    .replace(/[=?]/g, " ")
    .replace(MATH_FILLER, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!stripped) return null;
  if (!/^[0-9+\-*/^(). ]+$/.test(stripped)) return null;
  if (!/[0-9]/.test(stripped) || !/[+\-*/^]/.test(stripped)) return null;

  const tokens = tokenizeMath(stripped);
  if (!tokens) return null;
  const value = parseMathTokens(tokens);
  if (value === null || !Number.isFinite(value)) return null;

  const rounded = Math.round(value * 1e6) / 1e6;
  return `${stripped} = ${rounded}`;
}

/* ============================================================
 * Layer 1d — date & time (local, offline)
 * ============================================================ */

const DATETIME_PATTERN =
  /\b(time|date|today|now|day|samay|tarikh|aaj)\b/i;

function tryDateTime(text: string): string | null {
  const norm = normalize(text);
  if (!DATETIME_PATTERN.test(norm)) return null;
  // Prefer explicit clock/date phrasing over incidental word hits.
  const wantsTime = /\b(time|now|samay|clock)\b/.test(norm);
  const wantsDate = /\b(date|today|day|tarikh|aaj)\b/.test(norm);

  const now = new Date();
  const time = now.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const date = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (wantsTime && !wantsDate) return `Right now it's ${time} (${zone}).`;
  if (wantsDate && !wantsTime) return `Today is ${date}.`;
  return `It's ${time} on ${date} (${zone}).`;
}

/* ============================================================
 * Universal intent classifier (offline, instant)
 * ============================================================ */

const INTENT_PATTERNS: Array<{ intent: Intent; pattern: RegExp }> = [
  { intent: "weather", pattern: /\b(weather|temperature|forecast|mausam|rain|humidity)\b/i },
  { intent: "currency", pattern: /\b(usd|inr|eur|gbp|jpy|dollar|rupee|rupees|euro|pound|yen|exchange rate|currency)\b|\$[0-9]|₹[0-9]/i },
  { intent: "units", pattern: /\b(km to|miles? to|kg to|lbs? to|pounds? to|celsius|fahrenheit|°[cf]\b|convert|inches? to|cm to|gb to|mb to|tb to|kmh|mph|minutes? to|hours? to)\b/i },
  { intent: "math", pattern: /^[0-9+\-*/^(). =?×÷\s]+$/ },
  { intent: "papers", pattern: /\b(paper|papers|arxiv|research|researchers|study|studies|published|publication|attention is all|transformer architecture)\b/i },
  { intent: "news", pattern: /\b(news|latest|trending|happening|announced|announcement|released|launch|launched|update on)\b/i },
  { intent: "compare", pattern: /\b(vs\.?|versus|compare|comparison|difference between|better than|which is better)\b/i },
  { intent: "howto", pattern: /^(how (to|do i|can i|does)|what'?s the (best )?way to|steps to|guide to|tutorial)/i },
  { intent: "code", pattern: /\b(github|repo|repository|repositories|open[- ]source|codebase|source code|commit|pull request)\b/i },
  { intent: "package", pattern: /\b(npm|pypi|pip install|package|library|framework|react|next\.?js|nextjs|vue|svelte|angular|pytorch|tensorflow|pandas|numpy|fastapi|express|django|flask|langchain|hugging ?face|tailwind|prisma|graphql|redis|postgres|mongodb)\b/i },
  { intent: "weather", pattern: /\bweather (in|for|at)\b/i },
  { intent: "who", pattern: /^(who (is|was|were|are)|kya hai kaun)/i },
  { intent: "define", pattern: /^(what (is|are|was|were)|meaning of|define|explain|tell me about|batao about)/i },
];

export function classifyIntent(text: string): Intent {
  const norm = normalize(text);
  if (!norm) return "general";
  if (matchGreeting(text)) return "greeting";
  if (matchLocal(text)) return "portfolio";
  for (const entry of INTENT_PATTERNS) {
    if (entry.pattern.test(norm) || entry.pattern.test(text)) return entry.intent;
  }
  return "general";
}

/* ============================================================
 * Layer 1e — tech glossary (instant offline knowledge)
 * ============================================================ */

const GLOSSARY: Record<string, string> = {
  transformer: "A transformer is a neural network architecture built on self-attention (Vaswani et al., 2017). It processes tokens in parallel and powers models like GPT, BERT and Llama — the backbone of modern LLMs.",
  llm: "A Large Language Model is a transformer trained on massive text corpora to predict tokens. With billions of parameters, LLMs can summarize, reason, write code and converse — usually further aligned via RLHF or DPO.",
  rag: "Retrieval-Augmented Generation grounds an LLM in external knowledge: the query retrieves relevant documents (usually vector search), and the model answers with that context in the prompt. It cuts hallucination and keeps answers current.",
  embedding: "An embedding maps text (or images) into a dense vector where semantic similarity becomes geometric closeness — 'cat' and 'kitten' land near each other. Embeddings power search, RAG and recommendation.",
  "vector database": "A vector database (Pinecone, Weaviate, pgvector, Qdrant) indexes embeddings for fast approximate nearest-neighbour search — the retrieval half of RAG pipelines.",
  "fine-tuning": "Fine-tuning adapts a pre-trained model to a specific task or style by training further on a smaller dataset. LoRA/QLoRA make it cheap by training small adapter matrices instead of all weights.",
  "gradient descent": "Gradient descent optimises a model by repeatedly stepping parameters in the direction that reduces loss. Adam, AdamW and SGD with momentum are the workhorse optimisers.",
  "neural network": "A neural network is stacked layers of weighted transforms with non-linear activations. Training adjusts the weights via backpropagation so outputs match targets.",
  cnn: "A Convolutional Neural Network slides learned filters over images to detect features — edges, textures, shapes. Great for vision tasks like classification and defect detection.",
  "reinforcement learning": "Reinforcement learning trains an agent to act in an environment for cumulative reward. RLHF aligns LLMs with human preferences using an RL loop over a reward model.",
  "diffusion model": "A diffusion model learns to reverse gradual noise — starting from random noise and denoising into an image, audio or video. Stable Diffusion and DALL·E are diffusion-based.",
  overfitting: "Overfitting is when a model memorises training data instead of learning general patterns — training accuracy soars while validation accuracy stalls. Regularisation, dropout and more data fix it.",
  attention: "Attention lets a model weigh how much each token should influence every other token. Self-attention is what makes transformers context-aware — 'it' can resolve to the right noun.",
  token: "A token is the atomic unit models read — roughly a word-piece. 'Unbelievable' might be 3 tokens. Context windows and pricing are measured in tokens.",
  "prompt engineering": "Prompt engineering designs instructions, examples and structure so a model produces reliable output — system prompts, few-shot examples, chain-of-thought, and explicit constraints.",
  agent: "An AI agent couples an LLM with tools and a loop: perceive → plan → act → observe. Function calling, retrieval and memory turn a chat model into a system that does work.",
  quantization: "Quantization stores model weights at lower precision (int8, int4) — shrinking memory and speeding inference with a small accuracy trade-off. GPTQ, AWQ and GGUF are common formats.",
  distillation: "Knowledge distillation trains a small 'student' model to mimic a larger 'teacher' — recovering most of the quality at a fraction of the size and latency.",
  onnx: "ONNX is an open model interchange format. Exporting to ONNX lets the same model run on TensorRT, ONNX Runtime or edge accelerators with graph-level optimisations.",
  mlops: "MLOps covers the production lifecycle: data versioning, experiment tracking (MLflow), CI/CD for models, monitoring for drift and automated retraining.",
  docker: "Docker packages an app with its dependencies into a portable container image — 'works on my machine' becomes 'works everywhere'. Kubernetes orchestrates containers at scale.",
  kubernetes: "Kubernetes (K8s) schedules containers across a cluster — rolling updates, self-healing, autoscaling. The de-facto OS of the cloud.",
  redis: "Redis is an in-memory data store — sub-millisecond caching, queues (streams/pub-sub), rate limiting and session storage.",
  websocket: "WebSocket gives a persistent full-duplex connection between client and server — ideal for live feeds, chat and streaming tokens.",
  webassembly: "WebAssembly (Wasm) runs near-native code in the browser (and beyond) — C++/Rust modules next to JS. Great for codecs, CAD, and heavy compute on the web.",
  "edge computing": "Edge computing runs workloads close to the user (CDN nodes, devices) — lower latency, less bandwidth. Cloudflare Workers and Vercel Edge are common platforms.",
  "ci/cd": "CI/CD automates building, testing and deploying on every change — GitHub Actions, Jenkins. Small frequent releases beat big risky ones.",
  "gradient boosting": "Gradient boosting (XGBoost, LightGBM) builds trees sequentially, each correcting the last. Still the strongest baseline for tabular prediction.",
  lstm: "An LSTM is a recurrent network with gates that remember long-range context. Largely replaced by transformers for sequence tasks, still used in some time-series stacks.",
  gan: "A Generative Adversarial Network pits a generator against a discriminator — the generator learns to produce realistic samples that fool the discriminator.",
  "batch normalization": "Batch normalization stabilises training by normalising layer inputs per mini-batch — higher learning rates, faster convergence.",
  dropout: "Dropout randomly zeros activations during training so the network can't rely on single neurons — a cheap, effective regulariser.",
};

function matchGlossary(text: string): Answer | null {
  const norm = ` ${normalize(text)} `;
  for (const [term, explanation] of Object.entries(GLOSSARY)) {
    const needle = ` ${normalize(term)} `;
    if (norm.includes(needle)) {
      return {
        reply: explanation,
        source: "offline",
        suggestions: [
          { label: `How is ${term} used in production?` },
          { label: "What projects have you built?" },
        ],
      };
    }
  }
  return null;
}

/* ============================================================
 * Layer 1f — unit conversion (offline, exact factors)
 * ============================================================ */

const UNIT_FACTORS: Record<string, number> = {
  // length → metres
  mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, in: 0.0254,
  inches: 0.0254, ft: 0.3048, feet: 0.3048, foot: 0.3048, yard: 0.9144,
  yd: 0.9144, mile: 1609.344, miles: 1609.344,
  // mass → kilograms
  g: 0.001, gram: 0.001, grams: 0.001, kg: 1, kilo: 1, kilos: 1,
  kilogram: 1, kilograms: 1, lb: 0.45359237, lbs: 0.45359237,
  pound: 0.45359237, pounds: 0.45359237, oz: 0.028349523, ounce: 0.028349523,
  ton: 1000, tonne: 1000,
  // data → bytes
  byte: 1, bytes: 1, kb: 1024, mb: 1048576, gb: 1073741824,
  tb: 1099511627776,
  // time → seconds
  sec: 1, second: 1, seconds: 1, min: 60, minute: 60, minutes: 60,
  hr: 3600, hour: 3600, hours: 3600, day: 86400, days: 86400,
  week: 604800,
  // speed → m/s
  kmh: 0.277777778, kph: 0.277777778, mph: 0.44704, "m/s": 1,
};

const UNIT_GROUP: Record<string, string> = {
  mm: "length", cm: "length", m: "length", km: "length", inch: "length",
  in: "length", inches: "length", ft: "length", feet: "length",
  foot: "length", yard: "length", yd: "length", mile: "length",
  miles: "length",
  g: "mass", gram: "mass", grams: "mass", kg: "mass", kilo: "mass",
  kilos: "mass", kilogram: "mass", kilograms: "mass", lb: "mass",
  lbs: "mass", pound: "mass", pounds: "mass", oz: "mass", ounce: "mass",
  ton: "mass", tonne: "mass",
  byte: "data", bytes: "data", kb: "data", mb: "data", gb: "data", tb: "data",
  sec: "time", second: "time", seconds: "time", min: "time", minute: "time",
  minutes: "time", hr: "time", hour: "time", hours: "time", day: "time",
  days: "time", week: "time",
  kmh: "speed", kph: "speed", mph: "speed", "m/s": "speed",
};

function tryUnits(text: string): string | null {
  const match = text.match(
    /(-?\d+(?:\.\d+)?)\s*([a-z°/]+)\s*(?:to|in|into|->|→)\s*([a-z°/]+)/i,
  );
  if (!match) return null;
  const value = Number(match[1]);
  const from = (match[2] ?? "").toLowerCase();
  const to = (match[3] ?? "").toLowerCase();
  if (!Number.isFinite(value)) return null;

  // Temperature — special formulas.
  const temp = new Set(["c", "celsius", "f", "fahrenheit", "k", "kelvin"]);
  if (temp.has(from) && temp.has(to)) {
    let celsius = value;
    if (from.startsWith("f")) celsius = ((value - 32) * 5) / 9;
    else if (from.startsWith("k")) celsius = value - 273.15;
    let out = celsius;
    if (to.startsWith("f")) out = (celsius * 9) / 5 + 32;
    else if (to.startsWith("k")) out = celsius + 273.15;
    return `${value}° ${from.toUpperCase()} = ${Math.round(out * 100) / 100}° ${to.toUpperCase()}`;
  }

  const fromFactor = UNIT_FACTORS[from];
  const toFactor = UNIT_FACTORS[to];
  if (fromFactor === undefined || toFactor === undefined) return null;
  if (UNIT_GROUP[from] !== UNIT_GROUP[to]) {
    return `Can't convert ${from} to ${to} — they measure different things.`;
  }
  const out = (value * fromFactor) / toFactor;
  const rounded = Math.round(out * 1e6) / 1e6;
  return `${value} ${from} = ${rounded} ${to}`;
}

/* ============================================================
 * Layer 1g — world clocks (offline via Intl + city→timezone)
 * ============================================================ */

const CITY_ZONES: Array<{ keys: string[]; zone: string; label: string }> = [
  { keys: ["london", "uk"], zone: "Europe/London", label: "London" },
  { keys: ["new york", "nyc", "newyork"], zone: "America/New_York", label: "New York" },
  { keys: ["san francisco", "sf", "bay area", "silicon valley", "los angeles", "la"], zone: "America/Los_Angeles", label: "US Pacific" },
  { keys: ["tokyo", "japan"], zone: "Asia/Tokyo", label: "Tokyo" },
  { keys: ["singapore"], zone: "Asia/Singapore", label: "Singapore" },
  { keys: ["dubai", "uae"], zone: "Asia/Dubai", label: "Dubai" },
  { keys: ["sydney", "australia"], zone: "Australia/Sydney", label: "Sydney" },
  { keys: ["berlin", "germany"], zone: "Europe/Berlin", label: "Berlin" },
  { keys: ["india", "delhi", "mumbai", "bangalore", "bengaluru", "indore"], zone: "Asia/Kolkata", label: "India" },
];

function tryWorldClock(text: string): string | null {
  const norm = normalize(text);
  const wantsTime = /\b(time|now|samay|clock)\b/.test(norm);
  if (!wantsTime) return null;
  for (const city of CITY_ZONES) {
    if (city.keys.some((key) => norm.includes(key))) {
      const time = new Date().toLocaleTimeString("en-US", {
        timeZone: city.zone,
        hour: "numeric",
        minute: "2-digit",
      });
      return `Right now in ${city.label} it's ${time} (${city.zone}).`;
    }
  }
  return null;
}

/* ============================================================
 * Layer 3 — optional AI adapter (serverless; keys stay server-side)
 * ============================================================ */

async function askAi(query: string): Promise<WebResult | null> {
  const endpoint = process.env.NEXT_PUBLIC_ASK_ENDPOINT;
  if (!endpoint) return null;
  try {
    const response = await fetchWithTimeout(
      endpoint,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      },
      8000,
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      answer?: string;
      url?: string;
      sourceName?: string;
    };
    if (!data.answer) return null;
    return {
      title: query,
      summary: data.answer,
      url: data.url ?? "",
      sourceName: data.sourceName ?? "AI",
    };
  } catch {
    return null;
  }
}

/* ============================================================
 * Layer 2 — zero-key live internet (Wikipedia + DuckDuckGo)
 * ============================================================ */

interface WikiSummary {
  title?: string;
  extract?: string;
  description?: string;
  thumbnail?: { source?: string };
  content_urls?: { mobile?: { page?: string } };
}

async function searchWikipedia(query: string): Promise<WebResult | null> {
  try {
    const openSearchUrl =
      "https://en.wikipedia.org/w/api.php?action=opensearch&search=" +
      encodeURIComponent(query) +
      "&limit=3&origin=*&format=json";
    const openResponse = await fetchWithTimeout(openSearchUrl);
    if (!openResponse.ok) return null;
    const openData = (await openResponse.json()) as unknown;
    const titles = Array.isArray(openData) ? (openData[1] as unknown) : null;
    const title = Array.isArray(titles) ? (titles[0] as unknown) : null;
    if (typeof title !== "string" || !title) return null;

    const summaryUrl =
      "https://en.wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(title);
    const summaryResponse = await fetchWithTimeout(summaryUrl);
    if (!summaryResponse.ok) return null;
    const summary = (await summaryResponse.json()) as WikiSummary;
    if (!summary.extract) return null;

    return {
      title: summary.title ?? title,
      summary: summary.extract,
      url: summary.content_urls?.mobile?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      sourceName: "Wikipedia",
      thumbnail: summary.thumbnail?.source,
    };
  } catch {
    return null;
  }
}

interface DdgResponse {
  AbstractText?: string;
  AbstractURL?: string;
  AbstractSource?: string;
  Heading?: string;
  Answer?: string;
}

async function searchDuckDuckGo(query: string): Promise<WebResult | null> {
  try {
    const url =
      "https://api.duckduckgo.com/?q=" +
      encodeURIComponent(query) +
      "&format=json&no_html=1&skip_disambig=1";
    const response = await fetchWithTimeout(url);
    if (!response.ok) return null;
    const data = (await response.json()) as DdgResponse;
    const text = data.AbstractText || data.Answer;
    if (!text) return null;
    return {
      title: data.Heading || query,
      summary: text,
      url: data.AbstractURL || `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
      sourceName: data.AbstractSource || "DuckDuckGo",
    };
  } catch {
    return null;
  }
}

/* ============================================================
 * Layer 2b — universal zero-key sources (parallel fan-out)
 * ============================================================ */

/** GitHub repo search — top starred repository for dev queries. */
async function searchGitHub(query: string): Promise<WebResult | null> {
  try {
    const url =
      "https://api.github.com/search/repositories?sort=stars&order=desc&per_page=3&q=" +
      encodeURIComponent(query);
    const response = await fetchWithTimeout(url, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      items?: Array<{
        full_name?: string;
        description?: string;
        html_url?: string;
        stargazers_count?: number;
        language?: string;
      }>;
    };
    const repo = data.items?.[0];
    if (!repo?.full_name) return null;
    const stars =
      typeof repo.stargazers_count === "number"
        ? `★ ${repo.stargazers_count.toLocaleString("en-US")}`
        : "";
    return {
      title: repo.full_name,
      summary: `${repo.description ?? "Open-source repository."}${repo.language ? ` (${repo.language})` : ""} ${stars}`.trim(),
      url: repo.html_url ?? `https://github.com/${repo.full_name}`,
      sourceName: "GitHub",
    };
  } catch {
    return null;
  }
}

/** npm registry lookup — package card for library queries. */
const NPM_STOPWORDS = new Set([
  "npm", "package", "packages", "library", "libraries", "the", "what", "is",
  "are", "a", "an", "of", "latest", "version", "install", "for", "with",
  "to", "in", "and", "or", "js", "python", "about", "tell", "me", "how",
  "does", "do", "i", "use", "using", "best", "good", "new", "old", "find",
  "github", "repo", "repository", "search", "top", "compare", "vs",
]);

async function searchNpm(query: string): Promise<WebResult | null> {
  try {
    // Use the most specific content word as the likely package name.
    // Raw lowercase split (NOT normalize — it collapses double letters
    // and would corrupt real package names like "tailwindcss").
    const words = query
      .toLowerCase()
      .split(/[^a-z0-9@\-._]+/)
      .filter((w) => w.length > 1 && !NPM_STOPWORDS.has(w));
    const candidate = words[words.length - 1] ?? "";
    if (!candidate) return null;
    const response = await fetchWithTimeout(
      `https://registry.npmjs.org/${encodeURIComponent(candidate)}/latest`,
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      name?: string;
      version?: string;
      description?: string;
      homepage?: string;
    };
    if (!data.name) return null;
    return {
      title: `${data.name}@${data.version ?? "latest"}`,
      summary: data.description ?? "npm package.",
      url: data.homepage ?? `https://www.npmjs.com/package/${encodeURIComponent(data.name)}`,
      sourceName: "npm",
    };
  } catch {
    return null;
  }
}

/** Hacker News (Algolia) — top discussion for news/tech queries. */
async function searchHackerNews(query: string): Promise<WebResult | null> {
  try {
    const url =
      "https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=3&query=" +
      encodeURIComponent(query);
    const response = await fetchWithTimeout(url);
    if (!response.ok) return null;
    const data = (await response.json()) as {
      hits?: Array<{
        title?: string;
        url?: string | null;
        objectID?: string;
        points?: number | null;
      }>;
    };
    const hit = data.hits?.[0];
    if (!hit?.title) return null;
    return {
      title: hit.title,
      summary: `Top Hacker News discussion — ${hit.points ?? 0} points.`,
      url: hit.url ?? `https://news.ycombinator.com/item?id=${hit.objectID ?? ""}`,
      sourceName: "Hacker News",
    };
  } catch {
    return null;
  }
}

/** arXiv — top paper for research queries (regex-parsed Atom feed). */
async function searchArxiv(query: string): Promise<WebResult | null> {
  try {
    const url =
      "https://export.arxiv.org/api/query?max_results=3&sortBy=relevance&search_query=all:" +
      encodeURIComponent(query);
    const response = await fetchWithTimeout(url);
    if (!response.ok) return null;
    const xml = await response.text();
    const entries = xml.split("<entry>").slice(1);
    const first = entries[0];
    if (!first) return null;
    const title = first.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/\s+/g, " ").trim();
    const summary = first.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.replace(/\s+/g, " ").trim();
    const id = first.match(/<id>(.*?)<\/id>/)?.[1]?.trim();
    if (!title) return null;
    return {
      title,
      summary: (summary ?? "Research paper on arXiv.").slice(0, 320),
      url: id ?? `https://arxiv.org/search/?query=${encodeURIComponent(query)}`,
      sourceName: "arXiv",
    };
  } catch {
    return null;
  }
}

/** Open-Meteo — live weather card (geocode + current conditions). */
async function searchWeather(query: string): Promise<WebResult | null> {
  try {
    const place =
      query.match(/\b(?:weather|temperature|forecast|mausam)\s+(?:in|for|at)\s+([a-z\s,.-]{2,40})/i)?.[1]?.trim() ??
      query.replace(/\b(weather|temperature|forecast|mausam|in|for|at|what|is|the|like|today|now)\b/gi, " ").trim();
    if (!place) return null;
    const geo = await fetchWithTimeout(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(place)}`,
    );
    if (!geo.ok) return null;
    const geoData = (await geo.json()) as {
      results?: Array<{ name?: string; country?: string; latitude?: number; longitude?: number }>;
    };
    const location = geoData.results?.[0];
    if (!location?.latitude || !location?.longitude) return null;
    const wx = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`,
    );
    if (!wx.ok) return null;
    const wxData = (await wx.json()) as {
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
        weather_code?: number;
      };
    };
    const current = wxData.current;
    if (!current) return null;
    const codes: Record<number, string> = {
      0: "clear sky", 1: "mostly clear", 2: "partly cloudy", 3: "overcast",
      45: "fog", 48: "freezing fog", 51: "light drizzle", 61: "light rain",
      63: "rain", 65: "heavy rain", 71: "light snow", 73: "snow",
      80: "rain showers", 95: "thunderstorm",
    };
    const condition = codes[current.weather_code ?? -1] ?? "conditions vary";
    const where = `${location.name}${location.country ? `, ${location.country}` : ""}`;
    return {
      title: `Weather — ${where}`,
      summary: `${Math.round(current.temperature_2m ?? 0)}°C, ${condition}. Feels like ${Math.round(current.apparent_temperature ?? current.temperature_2m ?? 0)}°C · humidity ${current.relative_humidity_2m ?? 0}% · wind ${Math.round(current.wind_speed_10m ?? 0)} km/h.`,
      url: `https://open-meteo.com/?latitude=${location.latitude}&longitude=${location.longitude}`,
      sourceName: "Open-Meteo",
    };
  } catch {
    return null;
  }
}

/* ============================================================
 * Multi-source synthesis — primary answer + numbered citations
 * ============================================================ */

function synthAnswer(
  results: Array<WebResult & { url: string }>,
  query: string,
  intent: Intent,
  startedAt: number,
  aiResult?: WebResult | null,
): Answer {
  const valid = results.filter((result) => result && result.summary);
  const citations: Citation[] = [];
  const pushCitation = (result: WebResult): number => {
    const index = citations.length + 1;
    citations.push({
      index,
      title: result.title,
      url: result.url,
      sourceName: result.sourceName,
    });
    return index;
  };

  if (aiResult) {
    pushCitation(aiResult);
    for (const extra of valid.slice(0, 2)) pushCitation(extra);
    return {
      reply: aiResult.summary,
      source: "ai",
      web: aiResult,
      citations,
      meta: {
        intent,
        latencyMs: Math.round(performance.now() - startedAt),
        sources: citations.map((c) => c.sourceName),
      },
      suggestions: relatedSuggestions(query, intent),
    };
  }

  const primary = valid[0];
  if (!primary) return fallback(query, intent, startedAt);
  pushCitation(primary);

  let reply = primary.summary;
  const extras = valid.slice(1, 3);
  if (extras.length > 0) {
    const lines = extras.map((extra) => {
      const index = pushCitation(extra);
      const snippet =
        extra.summary.length > 140
          ? `${extra.summary.slice(0, 137).trimEnd()}…`
          : extra.summary;
      return `• ${snippet} — ${extra.sourceName} [${index}]`;
    });
    reply = `${reply}\n\nMore from the web:\n${lines.join("\n")}`;
  }

  return {
    reply,
    source: "web",
    web: primary,
    citations,
    meta: {
      intent,
      latencyMs: Math.round(performance.now() - startedAt),
      sources: citations.map((c) => c.sourceName),
    },
    suggestions: relatedSuggestions(query, intent),
  };
}

/** Deterministic follow-up chips per intent. */
function relatedSuggestions(query: string, intent: Intent): Suggestion[] {
  switch (intent) {
    case "package":
    case "code":
      return [
        { label: `${query} on GitHub` },
        { label: `Alternatives to ${query}` },
        { label: "What's your tech stack?" },
      ];
    case "define":
    case "who":
      return [
        { label: `Tell me more about ${query}` },
        { label: `Latest news on ${query}` },
        { label: "What projects have you built?" },
      ];
    case "news":
      return [
        { label: `Explain ${query}` },
        { label: `Research papers on ${query}` },
        { label: "What's your tech stack?" },
      ];
    case "papers":
      return [
        { label: `What is ${query}?` },
        { label: "What projects have you built?" },
        { label: "How can I contact you?" },
      ];
    case "weather":
      return [
        { label: "What's the time in Tokyo?" },
        { label: "What projects have you built?" },
        { label: "How can I contact you?" },
      ];
    default:
      return DEFAULT_SUGGESTIONS;
  }
}

/* ============================================================
 * Layer 4 — graceful fallback
 * ============================================================ */

function fallback(query: string, intent: Intent = "general", startedAt?: number): Answer {
  return {
    reply:
      "I couldn't find a confident answer for that one — but here are some quick ways to search. Or ask me about my projects, skills, or experience!",
    source: "offline",
    externalQuery: query,
    meta:
      startedAt !== undefined
        ? {
            intent,
            latencyMs: Math.round(performance.now() - startedAt),
            sources: [],
          }
        : undefined,
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

/* ============================================================
 * Orchestrator — universal answer engine (intent → fan-out →
 * synthesis → citations)
 * ============================================================ */

export async function answerQuery(text: string): Promise<Answer> {
  const trimmed = text.trim();
  const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!trimmed) return fallback(text);

  // Cache — snappy repeats for identical queries.
  const cacheKey = normalize(trimmed);
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  // 1. Greetings & small talk
  const greeting = matchGreeting(trimmed);
  if (greeting) return finish(cacheKey, greeting);

  // 2. Local portfolio knowledge
  const local = matchLocal(trimmed);
  if (local) return finish(cacheKey, local);

  // 3. Offline utilities — math, units, glossary, clocks, date/time
  const math = tryMath(trimmed);
  if (math) {
    return finish(cacheKey, {
      reply: math,
      source: "offline",
      meta: { intent: "math", latencyMs: Math.round(performance.now() - startedAt), sources: [] },
    });
  }

  const units = tryUnits(trimmed);
  if (units) {
    return finish(cacheKey, {
      reply: units,
      source: "offline",
      meta: { intent: "units", latencyMs: Math.round(performance.now() - startedAt), sources: [] },
    });
  }

  const glossary = matchGlossary(trimmed);
  if (glossary) {
    return finish(cacheKey, {
      ...glossary,
      meta: { intent: "define", latencyMs: Math.round(performance.now() - startedAt), sources: [] },
    });
  }

  const worldClock = tryWorldClock(trimmed);
  if (worldClock) {
    return finish(cacheKey, {
      reply: worldClock,
      source: "offline",
      meta: { intent: "datetime", latencyMs: Math.round(performance.now() - startedAt), sources: [] },
    });
  }

  const dateTime = tryDateTime(trimmed);
  if (dateTime) {
    return finish(cacheKey, {
      reply: dateTime,
      source: "offline",
      meta: { intent: "datetime", latencyMs: Math.round(performance.now() - startedAt), sources: [] },
    });
  }

  // 4. Intent-routed universal web fan-out (parallel sources).
  const intent = classifyIntent(trimmed);

  // 4a. Layer 3 — AI adapter (if configured) leads the synthesis.
  const ai = await askAi(trimmed);

  // 4b. Pick source set by intent and run in parallel.
  const sourcePlan: Record<Intent, Array<(q: string) => Promise<WebResult | null>>> = {
    greeting: [],
    portfolio: [],
    fun: [],
    math: [],
    units: [],
    currency: [],
    datetime: [],
    weather: [searchWeather, searchWikipedia],
    define: [searchWikipedia, searchDuckDuckGo],
    who: [searchWikipedia, searchDuckDuckGo],
    compare: [searchWikipedia, searchDuckDuckGo, searchHackerNews],
    howto: [searchWikipedia, searchDuckDuckGo, searchHackerNews],
    package: [searchNpm, searchGitHub, searchWikipedia],
    code: [searchGitHub, searchNpm, searchWikipedia],
    news: [searchHackerNews, searchWikipedia, searchDuckDuckGo],
    papers: [searchArxiv, searchWikipedia, searchDuckDuckGo],
    general: [searchWikipedia, searchDuckDuckGo, searchHackerNews],
  };
  const runners = sourcePlan[intent] ?? sourcePlan.general;
  const settled = await Promise.allSettled(runners.map((run) => run(trimmed)));
  const results = settled
    .map((outcome) => (outcome.status === "fulfilled" ? outcome.value : null))
    .filter((result): result is WebResult => result !== null);

  const answer = synthAnswer(results, trimmed, intent, startedAt, ai);
  return finish(cacheKey, answer);
}

/** Attach telemetry + cache before returning. */
function finish(key: string, answer: Answer): Answer {
  cacheSet(key, answer);
  return answer;
}

/** One-click external search destinations for fallback answers. */
export function externalSearchLinks(query: string): Array<{
  label: string;
  url: string;
}> {
  const encoded = encodeURIComponent(query);
  return [
    { label: "Google", url: `https://www.google.com/search?q=${encoded}` },
    { label: "Wikipedia", url: `https://en.wikipedia.org/w/index.php?search=${encoded}` },
    { label: "Perplexity", url: `https://www.perplexity.ai/search?q=${encoded}` },
  ];
}
