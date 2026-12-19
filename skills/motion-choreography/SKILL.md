---
name: motion-choreography
description: Architect fluid, reversible, zero-lag scroll choreography and smooth-scrolling systems for React and Next.js websites using Lenis and GSAP ScrollTrigger. Use this skill whenever the user asks for smooth scroll, Framer-style fluid scrolling, parallax depth, scroll-linked reveals, masked heading animations, sticky storytelling sections, cinematic page rhythm, or fixing laggy/jittery scroll animations — even if they don't mention Lenis or ScrollTrigger by name.
---

# Motion Choreography

Design motion that feels **physical, continuous, and calm** — never a pile of identical fade-ins and never a laggy virtual scroller fighting the browser.

This skill covers the **architecture, timing rhythm, Lenis + ScrollTrigger orchestration, sticky storytelling math, and accessibility gates**. Pair it with standard GSAP API documentation only when you need low-level method signatures.

---

## Core Principles

1. **One scroll clock.** Either native scrolling drives CSS `animation-timeline`, or Lenis drives `ScrollTrigger.update` inside `gsap.ticker`. Never mix both clocks on the same elements.
2. **Native touch stays native.** Smooth desktop wheel inertia with Lenis (`syncTouch: false`); let iOS/Android keep hardware-accelerated touch momentum.
3. **Depth beats generic fade-ins.** Pair quiet one-shot entrances with selective, reversible `scrub` parallax so motion continues *after* an element enters view.
4. **Vary personality by role.** Headings, copy, cards, dividers, background atmosphere, and interactive visuals should not share one identical preset.
5. **Progressive enhancement first.** Content is readable with JS off, reduced motion on, short viewports, or direct hash jumps — never trapped at `opacity: 0`.
6. **Single token source.** Put durations, eases, scrub smoothing, parallax distances, and breakpoints in one `motion-tokens.ts` file. Keep every module small and single-purpose.

---

## Decision Matrix: Pick the Lightest Tool That Fits

| Goal | Recommended Mechanism | Why |
|---|---|---|
| Hover, press, focus, icon nudge | CSS `transition` (`150–300ms`) | Zero JS overhead, instant tactile feedback |
| Simple load-only hero entrance | CSS `@keyframes` or lightweight mount tween | Plays immediately without waiting for ScrollTrigger |
| Continuous parallax / fluid wheel feel | **Lenis + GSAP ScrollTrigger** (`templates/`) | Unified clock, silky desktop inertia, reversible `scrub` |
| Pure CSS site with zero JS scroll needs | CSS `animation-timeline: scroll()/view()` | Compositor-only, 0 KB JS — *do not pair with Lenis* |
| Multi-phase scroll storytelling | **Native CSS `position: sticky` + pure `phase()` math** | Avoids JS `pin: true` DOM reparenting and layout jumps |
| Full-screen pinned 3D / WebGL / particle stage | **Strictly opt-in** with static grid fallback | High GPU/battery cost; inappropriate for most content pages |

---

## Motion Personality by Element Role

| Role | Entry / Scrub Style | Typical Range |
|---|---|---|
| **Hero foreground copy** | Scrubbed upward drift | `y: -40px` to `-65px`, `scrub: 0.6` |
| **Hero visual / background** | Counter-drift + gentle scale | `yPercent: 8–12%`, `scale: 1.035–1.055`, `scrub: 0.6` |
| **Display headline** | Overflow-clipped word rise (`MaskedHeading`) or soft rise + light blur | `0.65s expo.out`, `0.06s` stagger (keep `<= 8` words) or `y: 25–45px`, `blur(5px)`, `0.85–1.1s power3.out` |
| **Body copy & CTAs** | Subtle rise + staggered fade | `y: 20–26px`, `0.7–1.0s power3.out`, `0.06–0.09s` stagger |
| **Hairline dividers** | Directional rule draw | `scaleX: 0 → 1`, `transformOrigin: "left"`, `1.2–1.5s power3.inOut` |
| **Cards & lists** | Restrained stagger (cap group delay) | `y: 20–30px`, `0.06–0.09s` stagger, `clearProps` on finish |
| **Ambient atmosphere** | Slow reversible `scrub` via CSS custom properties | `scrub: 0.7–0.85`, GPU `transform` only |
| **Hover / press micro-UI** | Subtle lift or press settle | `150–300ms`, `translateY(-2px)` / `scale(0.97)` |

*Exact details and easing curves: [references/presets-and-easing.md](references/presets-and-easing.md).*

---

## Non-Negotiable Reliability & Accessibility Gates

Before writing code, enforce every item below:

- [ ] **Single Lenis instance** with `autoRaf: false`, `syncTouch: false`, `allowNestedScroll: true`, and shared `scrollTo()` controller. Never spin up a second Lenis inside a child section.
- [ ] **`gsap.ticker.lagSmoothing(0)`** and **`ScrollTrigger.config({ ignoreMobileResize: true })`** set once during registration.
- [ ] **No `ScrollTrigger.normalizeScroll(true)`** alongside Lenis on mobile.
- [ ] **Safe active class name** (e.g. `smooth-scroll-active`) — **never** prefix your custom class with `lenis-`, because Lenis removes every `lenis-*` class during scroll cleanup.
- [ ] **Pause Lenis when body overflow locks** (modals/drawers) and exempt `dialog, textarea, [data-lenis-prevent]`.
- [ ] **Skip above-the-fold reveals** (`rect.top < innerHeight * 0.88–0.90`) so initial loads and `#hash` deep links never flash blank.
- [ ] **Fast-forward focused elements** on `focusin` (`tween.progress(1)`).
- [ ] **`clearProps`** on one-shot reveal completion so finished elements do not retain GPU layers.
- [ ] **Refresh after fonts load** (`document.fonts.ready.then(() => ScrollTrigger.refresh())`).
- [ ] **Wrap everything in `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`** + `useGSAP(..., { scope })`. Never call `ScrollTrigger.killAll()` globally.
- [ ] **Animate compositor-friendly properties only** (`transform`, `opacity`, restrained `clip-path`). Avoid `top`, `left`, `width`, `height`, `margin`.
- [ ] **Mobile horizontal `scroll-snap` strips**: mark with `data-lenis-prevent-horizontal` and reveal the whole strip as one unit on narrow viewports so swiping never encounters a hidden card.

---

## Reference Guides & Ready-to-Use Templates

Load only the reference you need for the current task:

- **Lenis + GSAP setup, mobile physics & conflict prevention:** [references/lenis-gsap-integration.md](references/lenis-gsap-integration.md)
- **Parameter ranges, easing curves & reveal hygiene:** [references/presets-and-easing.md](references/presets-and-easing.md)
- **Sticky multi-phase tracks, pure `phase()` math & portal masks:** [references/sticky-storytelling.md](references/sticky-storytelling.md)
- **Reduced motion, fallbacks, DPR caps & ship checklist:** [references/performance-and-a11y.md](references/performance-and-a11y.md)

Drop-in TypeScript starters live in `templates/`:
- `motion-tokens.ts` · `gsap.ts` · `scroll.ts` · `SmoothScroll.tsx` · `ScrollChoreography.tsx` · `MaskedHeading.tsx` · `phase-math.ts`

---

## Recommended Workflow

1. **Audit first.** Check whether the site already uses CSS `animation-timeline`, competing smooth scrollers, nested horizontal rails, autoplay videos, or modals.
2. **Choose scope.** Use native CSS for simple motion; add Lenis + ScrollTrigger only when fluid desktop wheel feel and multi-plane `scrub` serve the experience.
3. **Copy & tune tokens.** Start from `templates/motion-tokens.ts`, `gsap.ts`, `scroll.ts`, and `SmoothScroll.tsx`.
4. **Wire choreography sparingly.** Pick 1 hero depth pair, 1 ambient continuous layer, restrained section entrances, and 1–2 product-storytelling moments — leave breathing room between them.
5. **Verify in a real browser.** Check `scrollY = 0 → mid → end → 0` reversibility, deep-link reloads, dark/light contrast, keyboard tabbing, `prefers-reduced-motion: reduce`, and mobile `390px` horizontal swipe rails.
