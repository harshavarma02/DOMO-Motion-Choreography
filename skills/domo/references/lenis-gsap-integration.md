# Lenis + GSAP ScrollTrigger Integration

A shared ticker coordinates updates. Wheel smoothing and animation catch-up are separate decisions.

---

## 1. The Unified Clock

ScrollTrigger can observe native scrolling by itself. If the design also needs Lenis wheel smoothing, find out who already advances that instance. The example below uses GSAP's ticker, so it disables Lenis's automatic frame loop. Combine it with the cleanup in section 5.

```ts
// Register on the client outside component-scoped GSAP contexts.
gsap.registerPlugin(ScrollTrigger);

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

### What the integration controls

- **`time * 1000`**: GSAP passes time in **seconds**; Lenis expects **milliseconds**.
- **Global timing:** DOMO leaves ticker settings to the app. GSAP normally treats gaps longer than 500 ms as 33 ms. The [Lenis integration example](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger) uses `gsap.ticker.lagSmoothing(0)` to pass the full elapsed time through. This affects all GSAP animations and can cause jumps after a long stall. It cannot recover missed frames.
- **Mobile resize:** `ScrollTrigger.config({ ignoreMobileResize: true })` can reduce refreshes during address-bar changes, but measurements can go stale. Test the whole app before enabling it.
- **`autoRaf: false`**: Avoids advancing the same instance twice.
- **One controller per scroller.** Share the root instance for links and programmatic jumps. A separate scroll container has its own offset and may need a different policy.

---

## 2. Mobile Touch Physics: `syncTouch: false` vs `true`

- **Default recommendation: `syncTouch: false`.**
  This leaves touch momentum to the browser. Test pinch zoom, keyboard focus and nested scrolling on a real device.
- **Avoid `ScrollTrigger.normalizeScroll(true)` alongside Lenis.**
  Running both normalizers simultaneously causes competing touch interception, abrupt halts, or locked scrolling on iOS Safari.
- **Use `allowNestedScroll: true` + `data-lenis-prevent-horizontal`.**
  Lenis can delegate nested scrolling to the browser. Test horizontal swipes, vertical scrolling and both ends of the rail. [Lenis documents a cost](https://github.com/darkroomengineering/lenis#considerations) for automatic detection on each event. On deep pages, profile it against explicit `data-lenis-prevent` regions.

---

## 3. Who owns the transform?

A CSS scroll timeline and a GSAP tween can both write the same transform. Assign the property to one of them and test reversals. Independent properties can coexist.

### The safe handoff pattern

If GSAP and Lenis mount and unmount together, mark `<html>` with a **non-`lenis-` class name** (e.g. `smooth-scroll-active`) while Lenis is mounted, and gate CSS scroll timelines behind `:not(.smooth-scroll-active)`:

```css
/* GSAP owns the transform while Lenis is active */
html.smooth-scroll-active .ambient-cloud {
  animation: none;
  transform: translate3d(var(--cloud-x, 0%), var(--cloud-y, 0%), 0);
}

/* Pure CSS fallback when Lenis is inactive and motion is allowed */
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

[SmoothScroll](../templates/SmoothScroll.tsx) observes class and style changes on the body. It pauses Lenis when computed vertical overflow becomes hidden or clipped, and only resumes a pause it initiated. For locks on another element, integrate with the app's modal state.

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
