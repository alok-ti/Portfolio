/**
 * Prompt intent matching — the portfolio's conversational brain.
 *
 * Maps free-text questions to the five content categories so the
 * prompt bar genuinely works out of the box (no dead inputs).
 */

export type Category = "me" | "projects" | "skills" | "fun" | "contact";

export interface PromptResult {
  /** Short conversational reply shown above the card. */
  reply: string;
  /** Category card to open, if any. */
  category: Category | null;
  /** Extra action: open the resume in a new tab. */
  openResume?: boolean;
}

const RULES: Array<{
  keywords: string[];
  result: PromptResult;
}> = [
  {
    keywords: ["resume", "cv", "hire me", "hiring"],
    result: {
      reply: "Here's my background — my résumé is opening in a new tab too.",
      category: "me",
      openResume: true,
    },
  },
  {
    keywords: ["project", "work", "built", "build", "portfolio", "case study", "ship"],
    result: {
      reply: "Here are the systems I've built end to end — open any card for the full case study.",
      category: "projects",
    },
  },
  {
    keywords: ["skill", "stack", "tech", "tool", "language", "framework"],
    result: {
      reply: "This is the stack I reach for in production.",
      category: "skills",
    },
  },
  {
    keywords: ["contact", "email", "reach", "hire", "touch", "talk", "connect", "linkedin"],
    result: {
      reply: "Let's talk — my inbox is open.",
      category: "contact",
    },
  },
  {
    keywords: ["fun", "terminal", "play", "neofetch", "command", "cli", "easter"],
    result: {
      reply: "Something a little more hands-on — try a command in the terminal.",
      category: "fun",
    },
  },
  {
    keywords: ["about", "me", "who", "bio", "story", "yourself", "experience", "background"],
    result: {
      reply: "A quick introduction — and where I've worked.",
      category: "me",
    },
  },
  {
    keywords: ["hi", "hello", "hey", "yo", "namaste"],
    result: {
      reply: "Hey! Ask me anything — or pick a card below to explore.",
      category: null,
    },
  },
  {
    keywords: ["help", "what can you do", "commands", "options"],
    result: {
      reply: "You can ask about: about · projects · skills · experience · resume · contact — or use the pills below.",
      category: null,
    },
  },
];

const FALLBACK: PromptResult = {
  reply: "Hmm, I didn't quite catch that — try “projects”, “skills”, “resume”, or “contact”, or tap a pill below.",
  category: null,
};

/** Match a prompt to the best conversational response. */
export function matchIntent(raw: string): PromptResult {
  const text = raw.toLowerCase();
  for (const rule of RULES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.result;
    }
  }
  return FALLBACK;
}
