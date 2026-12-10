# Motion Language Spec — Alok Portfolio

> Defined per **motion-skills / motion-art-direction**: one easing vocabulary, one timing
> scale, one transition family — reused everywhere. Consistency reads as confidence.
> Numeric values verified against **motion-skills / animation-principles**.

## Direction (Step 1–3)

| | |
|---|---|
| **Brief** | Personal developer portfolio. Audience: recruiters, founders, fellow devs. Message: "I build fast, accessible, polished web experiences." Platform: desktop + mobile web. Mood: *confident · calm · precise*. |
| **Tone & energy** | **Calm × Sharp** (premium tech cell): deliberate, clean, tight but unhurried. |
| **Personality** | **Corporate** family (UI/product default), sharpened with a decisive decelerate-landing curve. No bounce on content; overshoot only on button press release. |

## Motion-language spec (the single source of truth)

| Property | Choice (ONE) | Value |
|---|---|---|
| Easing family | Decelerate-landing ("out-quint") for ~90% of moves | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Exit curve (the only 2nd curve) | Accelerate-away | `cubic-bezier(0.7, 0, 0.84, 0)` |
| Base timing unit | 200ms — everything is a multiple | micro `1×` (200ms), UI enter `2×` (400ms), hero `3–3.5×` (600–700ms), exit `1–1.25×` (200–250ms) |
| Transition family | Fade + ≤24px translate (or ≤8% scale). **No** wipes, spins, slides-from-offscreen, or parallax scrub | `opacity`, `translateY`, `scale` only |
| Stagger rhythm | 60ms cascade, top-to-bottom, max ~8 children (cap total ≈ 700ms) | `--stagger: 60ms` |
| Motion intensity | Travel ≤ 24px (reveal y: 14px), scale 0.96→1 (grid cards 0.94→1), overshoot 0% on content, ≤ 3% on button press release | |
| Hold discipline | ≥ 300ms of stillness after each beat; reveals play **once** (never reverse on scroll-up); no looped animation on text being read | |

## Motion hierarchy (what earns motion)

| Tier | Element | Motion |
|---|---|---|
| **Hero** | Headline staging (eyebrow → h1 lines → lead → CTAs), ambient canvas constellation | Staged 600–700ms enters, 90ms step between hero children |
| **Support** | Stat cards, skill chips, project cards, timeline rows, nav states, buttons | 400ms scroll reveals, 60ms stagger; micro hover/press (150–250ms) |
| **Texture** | Canvas point-drift background, availability dot pulse | Slow (≥ 8s loops), low contrast, **paused when offscreen/tab hidden**, frozen static frame under `prefers-reduced-motion` |

**Restraint (the senior move):** exactly one "wow" moment — the hero. Everything else is
micro-interaction. Two curves maximum. One animation style per component class.

## Quick numbers (from animation-principles)

| Need | Duration | Easing |
|---|---|---|
| Hover feedback | 150ms | `cubic-bezier(0.33, 1, 0.68, 1)` (easeOutCubic) |
| Button press | 90ms down / 220ms up | down easeOutCubic, up `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| Card / list reveal | 400–500ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Hero headline | 600–700ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Number count-up | 900ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Menu open / close | 250ms / 200ms | open easeOutQuint / close exit curve |
| Looping ambient only | ≥ 8s | `linear` or eased sine drift |

## Consistency checklist (audit before sign-off)

- [x] Same easing family on comparable moves (no stray `linear`/`ease`)
- [x] All durations multiples of the 200ms base unit
- [x] Only fade + short-translate transitions
- [x] Stagger = 60ms everywhere grouped reveals appear
- [x] No two moves stacked without rest; reveals fire once
- [x] Exactly one hero moment per page
- [x] `prefers-reduced-motion`: final states rendered instantly, ambient frozen
