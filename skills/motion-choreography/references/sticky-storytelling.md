# Sticky Storytelling & Pure `phase()` State Machines

Multi-phase scroll narratives (e.g., rotating a deck, expanding a reveal aperture, transitioning from proof to call-to-action) break down quickly when built with ad-hoc scroll triggers.

The most resilient architecture combines **native CSS `position: sticky`** with a **pure, stateless, unit-testable `progress -> state` function**.

---

## 1. Prefer Native `position: sticky` Over JS `pin: true`

Instead of letting JavaScript reparent DOM nodes into pin-spacer wrappers:

```css
.story-track {
  position: relative;
  height: 460svh; /* Tune to number of beats */
}

.story-sticky {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: clip;
}
```

Use ScrollTrigger **only as a progress observer**:

```ts
ScrollTrigger.create({
  trigger: trackEl,
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  onUpdate: (self) => applyStoryFrame(self.progress),
});
```

### Advantages
- Zero DOM reparenting and zero pin-spacer height flicker on resize.
- Works seamlessly with Lenis and native scrollbar dragging.
- Instantaneous reversal when scrolling backward or jumping via anchor.

---

## 2. Pure, Reversible `phase()` Math

Model the entire sequence in a pure module with zero DOM imports (see `templates/phase-math.ts`):

```ts
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const phase = (value: number, from: number, to: number) => {
  if (to === from) return value >= to ? 1 : 0;
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t); // cubic smoothstep
};
```

Map a single normalized `progress` (`0 → 1`) into every layer's exact state:

```ts
export function storyState(progress: number) {
  const p = clamp01(progress);
  const travel = clamp01(p / 0.52) * 3;
  const whole = Math.floor(travel);
  const position = whole + phase(travel - whole, 0.24, 0.82); // dwell between beats

  return {
    position,
    activeIndex: Math.min(3, Math.round(position)),
    deckOpacity: 1 - phase(p, 0.52, 0.61),
    interludeOpacity: phase(p, 0.55, 0.65) * (1 - phase(p, 0.85, 0.93)),
    blurStrength: phase(p, 0.75, 0.9),
    portalExpand: phase(p, 0.7, 0.94),
    splitReveal: phase(p, 0.9, 0.995),
  };
}
```

Because the function is pure and stateless:
- **Forward and backward scrolling are mathematically identical.**
- Jumping directly to `progress = 0.82` renders the exact same frame as scrolling there slowly.
- You can unit-test every boundary (`0`, transitions, `1`, out-of-range inputs) in milliseconds with `node --test` (see `tests/phase-math.test.mjs`).

---

## 3. Exponential Portal Expansion (`clip-path: circle()`)

Linear radius growth makes a circle appear to accelerate fast and then crawl near the viewport corners. Exponential interpolation feels visually steady from a tiny dot all the way past the corners:

```ts
export function exponentialRadius(startPx: number, coverPx: number, t: number) {
  const clamped = clamp01(t);
  return startPx * Math.pow(coverPx / startPx, clamped);
}
```

Where `coverPx` is the hypotenuse from the portal center `(cx, cy)` to the farthest viewport corner:

```ts
const coverPx = Math.hypot(
  Math.max(cx, width - cx),
  Math.max(cy, height - cy)
) + 2;
```

### Spatial feathered blur (instead of blurring the whole headline)
Overlay a duplicate layer with `filter: blur(14px–16px)` and a radial `mask-image` centered on `(cx, cy)` whose reach expands with the portal radius (`reach = radius * 2.8 + 12`). Only the area immediately around the expanding edge softens — the rest of the copy stays razor-sharp.

---

## 4. Accessibility Sync (`inert` & `aria-hidden`)

Whenever stacked sticky layers fade in and out, keep DOM interactivity aligned with visibility so keyboard and screen-reader users never land on invisible buttons:

```ts
deckLayer.inert = state.deckOpacity < 0.9;
deckLayer.setAttribute('aria-hidden', String(state.deckOpacity < 0.1));
portalLayer.inert = state.splitReveal < 0.1;
portalLayer.setAttribute('aria-hidden', String(state.splitReveal < 0.1));
```

Always provide a **static fallback layout** (e.g., a clean 2-column CSS grid) whenever:
- `prefers-reduced-motion: reduce` is active,
- viewport height is very short (e.g. landscape phones `max-height: 540px`),
- WebGL context fails or triggers `webglcontextlost`, or
- JavaScript is disabled (`<noscript>`).

---

## 5. Frame-Rate Independent Damping (3D / Pointer Tilt)

When smoothing pointer or drag velocity inside a `requestAnimationFrame` loop, use exponential decay instead of fixed `lerp += 0.1` so 60Hz and 120Hz displays feel identical:

```ts
const alpha = 1 - Math.exp(-dtMs / 95); // ~95ms time constant
current += (target - current) * alpha;
```

Keep ambient floating loops gentle (small amplitude, slow sine period) and cap total velocity offsets so fast scrolls never tear layers off-screen.
