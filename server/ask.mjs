/**
 * Optional AI adapter (Layer 3 of the universal-search-bar pipeline).
 *
 * Deploy this as a serverless function (e.g. `/api/ask` on Vercel) and
 * point the site at it with NEXT_PUBLIC_ASK_ENDPOINT. API keys stay
 * strictly on the server — never in the frontend bundle. Without an
 * endpoint configured, the site skips straight to the zero-key web
 * layer (Wikipedia + DuckDuckGo), so nothing breaks.
 *
 * Example env (server-side only):
 *   GEMINI_API_KEY=...        (or OPENAI_API_KEY / GROQ_API_KEY)
 * Client env at build time:
 *   NEXT_PUBLIC_ASK_ENDPOINT=https://your-app.vercel.app/api/ask
 */

const MODEL = "gemini-2.0-flash";
const SYSTEM_PROMPT =
  "You are the portfolio assistant of Alok Tiwari, an AI/ML engineer. " +
  "Answer the visitor's question concisely in 2-4 sentences. Use web search " +
  "grounding for factual questions and include the key source when relevant.";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "method not allowed" });
  }

  const query = typeof request.body?.query === "string" ? request.body.query.trim() : "";
  if (!query) {
    return response.status(400).json({ error: "missing query" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return response.status(503).json({ error: "server not configured" });
  }

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: query }] }],
          tools: [{ googleSearch: {} }],
        }),
      },
    );

    if (!upstream.ok) {
      return response.status(502).json({ error: "upstream error" });
    }

    const data = await upstream.json();
    const answer =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => (typeof part?.text === "string" ? part.text : ""))
        .join("")
        .trim() || "";

    if (!answer) {
      return response.status(502).json({ error: "empty answer" });
    }

    return response.status(200).json({ answer, sourceName: "AI · Web-grounded" });
  } catch {
    return response.status(502).json({ error: "upstream error" });
  }
}
