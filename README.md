<p align="center">
  <img src="assets/banner.svg" alt="motion-choreography — Framer-style fluid scroll choreography for React & Next.js" width="100%" />
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
  <a href="skills/motion-choreography/SKILL.md"><img src="https://img.shields.io/badge/Stack-Lenis%20%2B%20GSAP-0E121B.svg" alt="Lenis + GSAP" /></a>
  <a href="skills/motion-choreography/references/performance-and-a11y.md"><img src="https://img.shields.io/badge/A11y-Reduced%20Motion%20First-10B981.svg" alt="Reduced Motion First" /></a>
  <a href="https://skills.sh"><img src="https://img.shields.io/badge/skills.sh-npx%20skills%20add-38BDF8.svg" alt="Install via skills.sh" /></a>
  <a href="https://github.com/harshavarma02"><img src="https://img.shields.io/badge/Author-harshavarma02-818CF8.svg" alt="Author harshavarma02" /></a>
</p>

Most "smooth scroll" websites end up feeling either **flat** (every section repeats the exact same 10px fade-in) or **laggy** (fighting clocks, hijacked mobile touch physics, rubber-banding frames, and invisible elements after hash reloads).

**`motion-choreography`** packages the architecture, timing ranges, bug guards, and drop-in TypeScript templates behind **Framer-style fluid scroll choreography** for React and Next.js — as an installable **AI Agent Skill**.

---

## Side-by-Side Comparison

<p align="center">
  <img src="assets/scroll-demo.gif" alt="Side-by-side comparison of dual-clock jitter versus unified Lenis and GSAP reversible scroll choreography" width="100%" />
</p>

*Original abstract demo showing why a single synchronized clock (`gsap.ticker` → `lenis.raf` → `ScrollTrigger.update`) with reversible smoothstep depth beats naive fades and dual-clock phase drift.*

---

## How It Works

<p align="center">
  <img src="assets/architecture.png" alt="Three-stage architecture: Unified Clock, Tokens and Pure Math, Orchestrated Layers" width="100%" />
</p>

---

## Real Bugs This Skill Prevents

| Common mistake | What breaks in production | Guard built into this skill |
|---|---|---|
| Calling `gsap.ticker.add(lenis.raf)` without `lagSmoothing(0)` | Scrubbed layers rubber-band after brief frame drops | Configured once inside `templates/gsap.ts` |
| Setting `syncTouch: true` or `ScrollTrigger.normalizeScroll(true)` with Lenis | iOS Safari stutters, drains battery, or locks scroll | `syncTouch: false` keeps native OS touch momentum |
| Mixing Lenis with CSS `animation-timeline: scroll()/view()` | Dual-clock phase drift and visual jitter | Explicit handoff guard (`smooth-scroll-active`) |
| Prefixing your custom root class with `lenis-` | Lenis's internal cleanup removes every `lenis-*` class on scroll | Safe non-`lenis-` guard class name |
| Ignoring horizontal `scroll-snap` strips or modals | Swiping carousels or scrolling dialogs hijacks page scroll | `allowNestedScroll: true`, `prevent` selector & `MutationObserver` body-lock |
| Hiding elements above the fold or blocking keyboard focus | Deep links land blank; `Tab` focuses invisible elements | Above-the-fold skip, `focusin` fast-forward & `clearProps` on complete |
| Reparenting DOM with JS `pin: true` on heavy stages | Layout flicker and height drift on mobile URL-bar resize | Native CSS `position: sticky` + ScrollTrigger progress observer |

---

## Install

Install in one command with the [skills.sh](https://skills.sh) CLI (supports Antigravity, Claude Code, Codex, Cursor, and more):

```bash
npx skills add harshavarma02/motion-choreography-skill
```

To target a specific skill or agent:

```bash
npx skills add harshavarma02/motion-choreography-skill --skill motion-choreography --agent claude-code
```

<details>
<summary>Manual install</summary>

Copy `skills/motion-choreography/` into your agent's skills directory:

```bash
# Project-local (.agents/skills/ — Antigravity, Codex, Cursor & compatible tools)
cp -r skills/motion-choreography /path/to/your-project/.agents/skills/

# Claude Code
cp -r skills/motion-choreography /path/to/your-project/.claude/skills/
```

For cross-project reuse, copy `skills/motion-choreography/` into your user-level global skills folder (`~/.claude/skills/` or `~/.gemini/antigravity/skills/`).

</details>

### Install runtime dependencies in your React / Next.js app

```bash
npm install lenis gsap @gsap/react
```

---

## Quick Start

Drop the starters from `skills/motion-choreography/templates/` into your app:

```tsx
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { ScrollChoreography } from '@/components/motion/ScrollChoreography';
import { MaskedHeading } from '@/components/motion/MaskedHeading';

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <ScrollChoreography routeKey="home" />

      <section data-hero-section>
        <div data-hero-copy>
          <MaskedHeading as="h1" text="Fluid scroll, zero lag" />
        </div>
        <div data-hero-visual>{/* Your hero artwork */}</div>
      </section>

      <div data-reveal="rule" />
      <section data-reveal="section">{/* Content */}</section>
    </>
  );
}
```

Add one CSS safety rule so global smooth scrolling never fights Lenis:

```css
html.lenis {
  scroll-behavior: auto !important;
}
```

---

## What's Included

```text
motion-choreography-skill/
├── assets/
│   ├── logo.svg                       # Standalone brand mark
│   ├── banner.svg                     # README header banner
│   ├── scroll-demo.gif                # Reversible side-by-side comparison demo
│   └── architecture.png               # Three-stage system diagram
├── skills/motion-choreography/
│   ├── SKILL.md                       # Decision matrix, role presets, gates & workflow
│   ├── references/
│   │   ├── lenis-gsap-integration.md  # Single clock, mobile syncTouch, dual-clock rules
│   │   ├── presets-and-easing.md      # Tested timing, distance & easing ranges
│   │   ├── sticky-storytelling.md     # Native sticky + pure reversible phase() math
│   │   └── performance-and-a11y.md    # Reduced motion, fallbacks, DPR caps & checklist
│   └── templates/
│       ├── motion-tokens.ts           # Single source of truth for motion tokens
│       ├── gsap.ts                    # One-time setup (lagSmoothing(0), ignoreMobileResize)
│       ├── scroll.ts                  # Shared Lenis controller for anchors & jumps
│       ├── SmoothScroll.tsx           # Unified Lenis + GSAP ticker provider
│       ├── ScrollChoreography.tsx     # Scoped useGSAP / matchMedia orchestrator
│       ├── MaskedHeading.tsx          # Overflow-clipped word reveal component
│       └── phase-math.ts              # Pure stateless clamp01 / smoothstep helpers
└── tests/
    └── phase-math.test.mjs            # Node test suite (zero extra dependencies)
```

---

## Verify

Run the built-in unit tests for the pure progress math utilities:

```bash
node --test tests/phase-math.test.mjs
```

---

## Author

Built by **Harsha Varma** ([@harshavarma02](https://github.com/harshavarma02)) · `varmaharsha360@gmail.com`

If this skill helped your site feel smoother or saved you from a scroll-jitter debugging session, consider giving it a **star** ⭐.

---

## Star History

<a href="https://star-history.com/#harshavarma02/motion-choreography-skill&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=harshavarma02/motion-choreography-skill&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=harshavarma02/motion-choreography-skill&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=harshavarma02/motion-choreography-skill&type=Date" />
  </picture>
</a>

---

## License

[MIT](LICENSE) © 2026 [Harsha Varma](https://github.com/harshavarma02)
