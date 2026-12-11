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

export interface Answer {
  reply: string;
  source: Source;
  category?: Category;
  openResume?: boolean;
  web?: WebResult;
  suggestions?: Suggestion[];
  /** Fallback: render one-click external search chips for this query. */
  externalQuery?: string;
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
 * Layer 4 — graceful fallback
 * ============================================================ */

function fallback(query: string): Answer {
  return {
    reply:
      "I couldn't find a confident answer for that one — but here are some quick ways to search. Or ask me about my projects, skills, or experience!",
    source: "offline",
    externalQuery: query,
    suggestions: DEFAULT_SUGGESTIONS,
  };
}

/* ============================================================
 * Orchestrator — priority router over the 4 layers
 * ============================================================ */

export async function answerQuery(text: string): Promise<Answer> {
  const trimmed = text.trim();
  if (!trimmed) return fallback(text);

  // 1. Greetings & small talk
  const greeting = matchGreeting(trimmed);
  if (greeting) return greeting;

  // 2. Local portfolio knowledge
  const local = matchLocal(trimmed);
  if (local) return local;

  // 3. Offline utilities — math, then date/time
  const math = tryMath(trimmed);
  if (math) return { reply: math, source: "offline" };

  const dateTime = tryDateTime(trimmed);
  if (dateTime) return { reply: dateTime, source: "offline" };

  // 4. Live internet — Layer 3 (AI, if configured) then Layer 2 (zero-key)
  const ai = await askAi(trimmed);
  if (ai) return { reply: ai.summary, source: "ai", web: ai };

  const wiki = await searchWikipedia(trimmed);
  if (wiki) return { reply: "Here's what I found on the web:", source: "web", web: wiki };

  const ddg = await searchDuckDuckGo(trimmed);
  if (ddg) return { reply: "Here's what I found on the web:", source: "web", web: ddg };

  // 5. Graceful fallback
  return fallback(trimmed);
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
