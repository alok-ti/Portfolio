# Deployment Guide — Portfolio

Site is a static Next.js export (GitHub Pages today). This guide covers
the three optional upgrades: the AI answer endpoint, custom domain, and
the FastAPI backend services.

---

## 1. AI answer endpoint (search bar L3)

The search bar calls `NEXT_PUBLIC_ASK_ENDPOINT` automatically when set
(`lib/search.ts` → Layer 3). Ship `server/ask.mjs` to any Node host:

### Vercel (recommended)
1. Push this repo to GitHub (already done).
2. <https://vercel.com/new> → import `alok-ti/Portfolio`.
3. Set **Root Directory** = `server` (uses `server/vercel.json`).
4. Environment variable: `GEMINI_API_KEY` = your Google AI Studio key
   (<https://aistudio.google.com/apikey> — free tier works).
5. Deploy → copy the URL (e.g. `https://server-xxxx.vercel.app`).
6. Set the site env `NEXT_PUBLIC_ASK_ENDPOINT=<that URL>` and rebuild:
   ```bash
   NEXT_PUBLIC_BASE_PATH=/Portfolio \
   NEXT_PUBLIC_SITE_URL=https://alok-ti.github.io/Portfolio \
   NEXT_PUBLIC_ASK_ENDPOINT=https://server-xxxx.vercel.app \
   npx next build
   ```
7. Commit the exported root + merge (same deploy routine as usual).

Any Node 18+ host works — `node ask.mjs` with `PORT` + `GEMINI_API_KEY`.

---

## 2. Custom domain (e.g. aloktiwari.dev)

1. Buy the domain (Namecheap / Cloudflare / Google Domains).
2. GitHub repo → Settings → Pages → Custom domain → enter the domain.
3. DNS: `CNAME www → alok-ti.github.io` (or `A` records to GitHub Pages IPs).
4. After DNS verifies, enable **Enforce HTTPS**.
5. Update `NEXT_PUBLIC_SITE_URL` + `metadataBase` and rebuild.

---

## 3. FastAPI backend services (`backend/`)

Each service (`docmind`, `modelforge`, `visionqc`, `fincast`) is a
self-contained FastAPI app. Deploy any of them to Render / Railway /
Fly.io:

```bash
# Render: New → Web Service → root directory e.g. backend/docmind
# Build:  pip install -r requirements.txt
# Start:  uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Point the project cards' `liveUrl` at the deployed URLs afterwards.

---

## Standard static deploy routine (GitHub Pages)

```bash
npx next build                                                    # smoke
NEXT_PUBLIC_BASE_PATH=/Portfolio \
NEXT_PUBLIC_SITE_URL=https://alok-ti.github.io/Portfolio npx next build
rm -rf _next _not-found _not-found.html _not-found.txt index.html index.txt \
  __next.__PAGE__.txt __next._tree.txt 404.html robots.txt sitemap.xml \
  og.png avatar.png icon.png projects
cp -a out/. ./ && touch .nojekyll
npx next build                                                    # local preview
git add -A && git commit -m "..." && git push origin <branch>
gh pr create --base main --head <branch> && gh pr merge <pr> --merge
```
