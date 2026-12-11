# Optional AI layer (Layer 3)

The portfolio's search bar answers everything offline-first. If you want
full AI reasoning with web-search grounding on top, plug in this adapter:

1. Deploy `ask.mjs` as a serverless function (on Vercel: copy it to
   `api/ask.js` — Vercel detects `/api/*` functions automatically).
2. Set the server env var `GEMINI_API_KEY` (or adapt the fetch to
   OpenAI/Groq — keys NEVER go into frontend code).
3. Set the build-time env var on the site:
   `NEXT_PUBLIC_ASK_ENDPOINT=https://your-app.vercel.app/api/ask`
4. Rebuild. The search bar now tries the AI layer first for general
   questions and falls back to Wikipedia + DuckDuckGo when the endpoint
   is missing, slow (8s timeout), or errors.

The static GitHub Pages build leaves `NEXT_PUBLIC_ASK_ENDPOINT` unset,
so the pipeline runs Layers 1 → 2 → 4 with no server at all.
