# Portfolio

Personal portfolio site for **Alok** — Software Developer. Hand-built with semantic HTML, token-driven CSS, and vanilla JavaScript. No build step, no dependencies — deploys anywhere (GitHub Pages, Netlify, a static server).

**Live sections:** Hero · About + highlights · Skills · Featured projects · Experience · Contact · Footer.

---

## Design & motion system

This project was designed and built by applying two AI skill collections end to end:

### 1. [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — design intelligence

The skill's search engine (`scripts/search.py`) generated the design system, persisted
in [`design-system/alok-portfolio/`](design-system/alok-portfolio/):

| Artifact | What it holds |
|---|---|
| `MASTER.md` | Global source of truth — pattern (Hero + Features + CTA), style (Minimalism & Swiss), colors, typography (Archivo / Space Grotesk), spacing, effects, pre-delivery checklist |
| `tokens.json` / `tokens.css` | W3C-style design tokens / CSS custom properties |
| `MOTION.md` | The motion language spec (see below) |
| `preview.html` | Visual preview of the resolved system |

Every one of the skill's 10 rule categories is implemented in the code:

| Priority | Rule | Where |
|---|---|---|
| 1 Accessibility | 4.5:1 text contrast (both themes), skip link, focus-visible rings, alt/aria labels, heading hierarchy, no color-only meaning | `styles.css`, `index.html` |
| 2 Touch & interaction | ≥44px targets, 8px+ gaps, press feedback, no hover-only behavior | `.btn`, `.icon-btn`, `.chip` |
| 3 Performance | Zero images (SVG + canvas), `font-display: swap`, aspect-ratio boxes (CLS≈0), deferred JS | `index.html` |
| 4 Style selection | One consistent style, one icon family (outline SVG), semantic tokens only | everywhere |
| 5 Layout & responsive | Mobile-first, breakpoints 375/768/1024/1440, no horizontal scroll, `max-w-6xl` container | `styles.css` |
| 6 Typography & color | 17px body, 1.7 line-height, 68ch measure, semantic `--color-*` tokens | `styles.css` |
| 7 Animation | Context-aware timing, motion carries meaning, `prefers-reduced-motion` honored | `app.js`, `MOTION.md` |
| 8 Forms & feedback | (Contact is `mailto:` — no form) | — |
| 9 Navigation | Predictable anchors, active state (`aria-current`), persistent sticky nav, escape/close on mobile menu | `app.js` |
| 10 Charts & data | (none) | — |

### 2. [motion-skills](https://github.com/iart-ai/motion-skills) — motion craft & direction

From **motion-art-direction** and **animation-principles**, one locked motion language
(full spec in [`design-system/alok-portfolio/MOTION.md`](design-system/alok-portfolio/MOTION.md)):

- **Tone:** Calm × Sharp · **Personality:** Corporate (UI default)
- **One easing family:** `cubic-bezier(0.22, 1, 0.36, 1)` — exits use `cubic-bezier(0.7, 0, 0.84, 0)` and nothing else
- **Base unit 200ms** (micro 150 · UI 400 · hero 650 · exit 220), **60ms stagger**, travel ≤24px
- **Hierarchy:** Hero = headline staging + ambient canvas · Support = reveals & micro-interactions · Texture = slow constellation drift (paused offscreen/hidden, frozen frame under reduced motion)
- **Restraint:** exactly one "wow" moment (the hero); reveals play once and never reverse
- **javascript-animation discipline:** the canvas world is a pure function of `t` (seekable, deterministic, seeded)

---

## Run it

```bash
# any static server works — e.g.
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Customize (make it yours)

| To change | Edit |
|---|---|
| Name, headline, bio, stats | `index.html` → hero (`#hero-title`), `#about` |
| Projects (real case studies) | `index.html` → `#work` — swap titles, descriptions, chips, and the `href="#"` links |
| Experience / education | `index.html` → `#experience` |
| Email & social links | `index.html` → hero `.hero__socials`, `#contact` (`mailto:alok@example.com` is a placeholder) |
| Colors / fonts / spacing | `styles.css` → `:root` tokens (values trace to `design-system/alok-portfolio/tokens.json`) |
| Motion feel | `styles.css` → motion tokens + `MOTION.md` (keep the spec consistent if you change it) |

## Accessibility notes

- Keyboard: skip link, visible focus rings, full tab order, Escape closes the mobile menu
- Contrast: every text pair ≥4.5:1 in **both** themes (checked numerically — dark 5.7–16.3:1, light 4.9–19:1)
- Motion: `prefers-reduced-motion` renders all final states instantly and freezes ambient animation
- Screen readers: decorative SVGs `aria-hidden`, icon links labeled, `aria-current` on nav

## Structure

```
├── index.html                     # single-page site
├── styles.css                     # tokens + components + motion + responsive
├── app.js                         # theme, nav, reveals, counters, ambient canvas
└── design-system/alok-portfolio/  # generated design system (UI/UX Pro Max)
    ├── MASTER.md                  # source of truth for visual rules
    ├── MOTION.md                  # motion language spec (motion-skills)
    ├── tokens.json / tokens.css   # design tokens
    └── preview.html               # design system preview
```
