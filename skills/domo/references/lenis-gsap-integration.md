# Lenis + GSAP ScrollTrigger Integration

Getting silky, zero-lag scroll in React / Next.js comes down to **one synchronized frame clock** and **staying out of mobile browsers' way**.

---

## 1. The Unified Clock

Always run Lenis with `autoRaf: false`, drive it from GSAP's ticker, and forward scroll updates to ScrollTrigger:

```ts
gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });

const lenis = new Lenis({
  autoRaf: false,
  duration: 1.15,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  syncTouch: false,
  allowNestedScroll: true,
  anchors: true,
  prevent: (node) =>
    Boolean(node.closest('dialog, textarea, [data-lenis-prevent]')),
});

lenis.on('scroll', ScrollTrigger.update);
const tick = (time: number) => lenis.raf(time * 1000);
gsap.ticker.add(tick);
```

### Why every single line matters

- **`time * 1000`**: GSAP passes time in **seconds**; Lenis expects **milliseconds**.
- **`gsap.ticker.lagSmoothing(0)`**: Without this, GSAP tries to "catch up" after a brief frame drop by jumping forward, causing visible rubber-banding on scrubbed parallax and sticky scenes.
- **`ScrollTrigger.config({ ignoreMobileResize: true })`**: Stops mobile Safari/Chrome URL-bar show/hide from recalculating trigger positions and causing sudden layout jumps while scrolling.
- **`autoRaf: false`**: Prevents two separate `requestAnimationFrame` loops drifting out of phase.
- **One instance per app**: Never instantiate a second `Lenis` inside a child section component. Share the single root controller via `templates/scroll.ts` so anchors, nav buttons, and programmatic jumps never fight each other.

---

## 2. Mobile Touch Physics: `syncTouch: false` vs `true`

- **Default recommendation: `syncTouch: false`.**
  iOS Safari and Android Chrome already perform native touch momentum scrolling on the hardware compositor thread. Setting `syncTouch: true` replaces native physics with a JS easing loop, increasing CPU/battery load and frequently dropping scrolling to 30–40 fps on pages with videos, images, or WebGL.
- **Avoid `ScrollTrigger.normalizeScroll(true)` alongside Lenis.**
  Running both normalizers simultaneously causes competing touch interception, abrupt halts, or locked scrolling on iOS Safari.
- **Use `allowNestedScroll: true` + `data-lenis-prevent-horizontal`.**
  Horizontal `overflow-x: auto; scroll-snap-type: x mandatory` carousels and timelines stay 100% swipeable without locking vertical scroll.

---

## 3. Critical Conflict: CSS `animation-timeline` vs Lenis

Native CSS scroll-driven animations (`animation-timeline: scroll()` or `view()`) sample the **underlying native scroll offset on the compositor thread**. Lenis interpolates scroll smoothly on the **main JS thread**.

Mixing both on the same elements produces **phase drift and subtle jitter**.

### The safe handoff pattern

Mark `<html>` with a **non-`lenis-` class name** (e.g. `smooth-scroll-active`) while Lenis is mounted, and gate CSS scroll timelines behind `:not(.smooth-scroll-active)`:

```css
/* GSAP owns the transform while Lenis is active */
html.smooth-scroll-active .ambient-cloud {
  animation: none;
  transform: translate3d(var(--cloud-x, 0%), var(--cloud-y, 0%), 0);
}

/* Pure CSS fallback when Lenis is inactive or reduced motion is off */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    html:not(.smooth-scroll-active) .ambient-cloud {
      animation: cloud-drift auto linear both;
      animation-timeline: scroll(root);
    }
  }
}
```

### Gotcha: never name your custom class `lenis-*`

Lenis's internal `cleanUpClassName()` runs whenever scroll state updates and strips `lenis` **plus every class starting with `lenis-`**. A custom class like `lenis-active` gets silently removed the moment the user scrolls, re-enabling competing CSS timelines mid-scroll. Always use a distinct prefix such as `smooth-scroll-active`.

---

## 4. Modal / Dialog Body-Lock Sync

Stop Lenis wheel inertia while a native modal, drawer, or lightbox locks page scroll:

```ts
const syncBodyLock = () => {
  if (document.body.style.overflow === 'hidden') lenis.stop();
  else lenis.start();
};
const observer = new MutationObserver(syncBodyLock);
observer.observe(document.body, {
  attributes: true,
  attributeFilter: ['style'],
});
```

Also pair this with CSS so global `scroll-behavior: smooth` never fights Lenis:

```css
html.lenis {
  scroll-behavior: auto !important;
}
```

---

## 5. React 19 / Next.js App Router Cleanup

- Always mark `SmoothScroll` and motion orchestrators `'use client'`.
- Wrap ScrollTrigger creation in `useGSAP(..., { scope })` or `gsap.matchMedia()`.
- On unmount, disconnect `MutationObserver`, call `gsap.ticker.remove(tick)`, remove `smooth-scroll-active`, clear the shared controller ref, and call `lenis.destroy()`.
- Never call `ScrollTrigger.killAll()` inside a component cleanup — it destroys triggers belonging to sibling routes or persistent shells.
