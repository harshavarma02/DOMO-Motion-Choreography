# Sticky Storytelling & Pure `phase()` State Machines

## 1. How long must the stage stay visible?

With a top-aligned sticky stage inside a track, the stage stops sticking when its bottom meets the track bottom. A 460svh track around a 100svh stage provides 360svh of travel, assuming no extra padding or margins. Divide that travel among the transitions and the pauses a reader needs. If the content exceeds the available height, let it flow normally.

Check [which ancestor provides the sticky scroll context](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position#sticky). An overflow wrapper can change it. Use GSAP pinning if the layout needs a timeline-controlled pin interval and account for the space that pinning adds.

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

Here the stage sticks in CSS. ScrollTrigger reports the fraction traveled. No animation is attached, so there is no playhead to scrub. Measure the stage itself because 100svh can differ from the current viewport height.

```ts
ScrollTrigger.create({
  trigger: trackEl,
  start: 'top top',
  end: () => '+=' + (trackEl.clientHeight - stageEl.clientHeight),
  onUpdate: (self) => applyStoryFrame(self.progress),
});
```

Only install the trigger when the track is taller than the stage. Recheck the layout after resizing and render the initial state even if progress starts at zero.

---

## 2. Pure, Reversible `phase()` Math

A phase is a smaller interval within the story. Subtract its start, then divide by its width to map it to [0, 1]. Use that fraction directly for constant speed. For a soft start and stop, a cubic with endpoint values 0 and 1 and zero slope at both ends gives `3t² − 2t³`. Its derivative `6t(1 − t)` vanishes at both ends. A zero-width phase is a switch.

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

Jumping to `progress = 0.82` returns the same target values as scrolling there slowly in either direction. [Unit tests](https://github.com/harshavarma02/DOMO-Motion-Choreography/blob/59bf719ee01dc293cf66e3b50e73a41063e48570/tests/phase-math.test.mjs) check the math. Whether the browser presents that frame on time is a [separate question](../principles/rendering.md).

---

## 3. Exponential Portal Expansion (`clip-path: circle()`)

Linear interpolation adds equal pixels per step. Exponential interpolation multiplies by the same factor per step. Halfway from 10 to 1000 px, those choices give 505 and 100 px respectively. Choose based on when the image should fill the screen. For positive radii:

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

For a fixed target, each frame should remove a fraction of the remaining error. Removing 10% per frame leaves less error after one second at 120 Hz than at 60 Hz. Instead let the error decay by a factor of exp(−dt / τ). Multiplying the factors for two time intervals gives the factor for their sum. After one time constant τ, about 37% of the original error remains. With no elapsed time, nothing should move.

```ts
const alpha = 1 - Math.exp(-dtMs / 95); // ~95ms time constant
current += (target - current) * alpha;
```

Keep ambient floating loops gentle (small amplitude, slow sine period) and cap total velocity offsets so fast scrolls never tear layers off-screen.
