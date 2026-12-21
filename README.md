<p align="center">
  <img src="assets/banner.svg" alt="DOMO — Motion Choreography for React and Next.js" width="100%" />
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
  <a href="skills/domo/SKILL.md"><img src="https://img.shields.io/badge/Stack-Lenis%20%2B%20GSAP-0E121B.svg" alt="Lenis + GSAP" /></a>
  <a href="skills/domo/references/performance-and-a11y.md"><img src="https://img.shields.io/badge/A11y-Reduced%20Motion%20First-10B981.svg" alt="Reduced Motion First" /></a>
  <a href="https://skills.sh"><img src="https://img.shields.io/badge/skills.sh-npx%20skills%20add-38BDF8.svg" alt="Install via skills.sh" /></a>
  <a href="https://github.com/harshavarma02"><img src="https://img.shields.io/badge/Author-harshavarma02-818CF8.svg" alt="Author harshavarma02" /></a>
</p>

[**DOMO**](skills/domo/SKILL.md) is an agent skill for designing and debugging scroll motion in React and Next.js.

When you scroll back to the same paragraph, should everything look exactly as it did before? A reading bar should. A photo might take a moment to settle. A citation you’ve already revealed should stay visible. [See how those choices change the implementation](skills/domo/references/scroll-reasoning.md).

**Why DOMO?** The name pairs the **DO** in DOM (Document Object Model) with the **MO** in motion. It describes how elements on a page move together as you scroll.

---

## Side-by-Side Comparison

<p align="center">
  <img src="assets/scroll-demo.gif" alt="DOMO comparison of dual-clock jitter versus unified Lenis and GSAP reversible scroll choreography" width="100%" />
</p>

*This animation illustrates timing differences with scripted jitter. It does not measure browser performance.*

The hero uses `scrub: true` to follow the page directly. Lenis still smooths wheel input. Use numeric scrub only when a layer should keep moving after the page stops. If frames drop, record a browser performance trace before tuning motion.

---

## How It Works

<p align="center">
  <img src="assets/architecture.png" alt="DOMO architecture: Unified Clock, Tokens and Pure Math, Orchestrated Layers" width="100%" />
</p>

---

## Scroll troubleshooting

| Cause | Possible symptom | What to check |
|---|---|---|
| Passing GSAP ticker seconds straight to Lenis | Incorrect scroll timing | Call `lenis.raf(time * 1000)` once per tick with `autoRaf: false` |
| Adding numeric scrub to a progress indicator | Animation trails the page | Use `scrub: true` and `ease: 'none'` |
| Combining multiple touch handlers | Competing scroll gestures | Keep `syncTouch: false` and avoid a second touch normalizer |
| CSS and GSAP animating the same property | Conflicting transforms | Gate the CSS timeline with `smooth-scroll-active` |
| Prefixing your custom root class with `lenis-` | Lenis's internal cleanup removes every `lenis-*` class on scroll | Safe non-`lenis-` guard class name |
| Ignoring horizontal `scroll-snap` strips or modals | Swiping carousels or scrolling dialogs hijacks page scroll | `allowNestedScroll: true`, `prevent` selector & `MutationObserver` body-lock |
| Hiding elements above the fold or blocking keyboard focus | Deep links land blank; `Tab` focuses invisible elements | Above-the-fold skip, `focusin` fast-forward and restoration of original styles |
| Reparenting DOM with JS `pin: true` on heavy stages | Layout flicker and height drift on mobile URL-bar resize | Native CSS `position: sticky` + ScrollTrigger progress observer |

---

## Install

Install in one command with the [skills.sh](https://skills.sh) CLI (supports Antigravity, Claude Code, Codex, Cursor, and more):

```bash
npx skills add harshavarma02/DOMO-Motion-Choreography
```

To target a specific skill or agent:

```bash
npx skills add harshavarma02/DOMO-Motion-Choreography --skill domo --agent claude-code
```

<details>
<summary>Manual install</summary>

Copy `skills/domo/` into your agent's skills directory:

```bash
# Project-local (.agents/skills/ — Antigravity, Codex, Cursor & compatible tools)
cp -r skills/domo /path/to/your-project/.agents/skills/

# Claude Code
cp -r skills/domo /path/to/your-project/.claude/skills/
```

For cross-project reuse, copy `skills/domo/` into your user-level global skills folder (`~/.claude/skills/` or `~/.gemini/antigravity/skills/`).

</details>

### Optional dependencies for the full example

```bash
npm install lenis gsap @gsap/react
```

---

## Quick Start

This example combines three templates. For native scrolling with GSAP, omit the `SmoothScroll` import and component. CSS-only effects need none of these packages.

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
          <MaskedHeading as="h1" text="Motion in sync" />
        </div>
        <div data-hero-visual>{/* Your hero artwork */}</div>
      </section>

      <div data-reveal="rule" />
      <section data-reveal="section">{/* Content */}</section>
    </>
  );
}
```

Mount `SmoothScroll` in a shared layout. By default, one `ScrollChoreography` instance targets the document. For multiple independent views, pass each instance a React ref with `scope={viewRef}` and render it after the referenced container. Change `routeKey` when its content changes.

If your site sets global CSS smooth scrolling, use this compatibility rule while Lenis is active.

```css
html.lenis {
  scroll-behavior: auto !important;
}
```

---

## What's Included

```text
DOMO-Motion-Choreography/
├── assets/
│   ├── logo.svg                       # Standalone brand mark
│   ├── banner.svg                     # README header banner
│   ├── scroll-demo.gif                # Reversible side-by-side comparison demo
│   └── architecture.png               # Three-stage system diagram
├── skills/domo/
│   ├── SKILL.md                       # Motion principles and diagnostic questions
│   ├── references/
│   │   ├── scroll-reasoning.md        # Worked examples and diagnostic tests
│   │   ├── sources.md                 # Existing tools and primary references
│   │   ├── lenis-gsap-integration.md  # Optional wheel smoothing and input handling
│   │   ├── presets-and-easing.md      # Example timing, distance and easing ranges
│   │   ├── sticky-storytelling.md     # Native sticky + pure reversible phase() math
│   │   └── performance-and-a11y.md    # Reduced motion, fallbacks, DPR caps & checklist
│   └── templates/
│       ├── motion-tokens.ts           # Single source of truth for motion tokens
│       ├── gsap.ts                    # ScrollTrigger registration and GSAP context helper
│       ├── scroll.ts                  # Shared Lenis controller for anchors & jumps
│       ├── SmoothScroll.tsx           # Unified Lenis + GSAP ticker provider
│       ├── ScrollChoreography.tsx     # Scoped useGSAP / matchMedia orchestrator
│       ├── MaskedHeading.tsx          # Overflow-clipped word reveal component
│       └── phase-math.ts              # Pure stateless clamp01 / smoothstep helpers
└── tests/
    ├── scrub-comparison.mjs           # Wheel reversal experiment
    ├── browser.mjs                    # Optional Chrome integration test
    ├── gallery.mjs                    # Native scroll snap and focus checks
    ├── fixture.tsx                    # React Strict Mode test page
    └── phase-math.test.mjs            # Node test suite (zero extra dependencies)
```

---

## Verify

Run the built-in unit tests for the pure progress math utilities:

```bash
node --test tests/phase-math.test.mjs
```

The optional browser test uses installed Chrome and runs the React templates in Strict Mode. From this repository on Node 24, run

```bash
npm install --no-save --no-package-lock react@19 react-dom@19 lenis@1.3 gsap@3 @gsap/react@2 esbuild playwright
node --test tests/browser.mjs tests/gallery.mjs
node tests/scrub-comparison.mjs
```

See [scroll timing and developer reports](docs/scroll-timing.md) for the experiment, measurements and limits.

The [gallery example](skills/domo/references/scroll-reasoning.md#can-the-last-card-fit-and-align) explains why a wider viewport can make alignment harder. The [source guide](skills/domo/references/sources.md) links to browser standards, GSAP helpers and the reasoning behind the examples.

---

## Author

Built by **Harsha Varma** ([@harshavarma02](https://github.com/harshavarma02)) · `varmaharsha360@gmail.com`

If this skill helped your site feel smoother or saved you from a scroll-jitter debugging session, consider giving it a **star** ⭐.

---

## Star History

<a href="https://star-history.com/#harshavarma02/DOMO-Motion-Choreography&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=harshavarma02/DOMO-Motion-Choreography&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=harshavarma02/DOMO-Motion-Choreography&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=harshavarma02/DOMO-Motion-Choreography&type=Date" />
  </picture>
</a>

---

## License

[MIT](LICENSE) © 2026 [Harsha Varma](https://github.com/harshavarma02)
