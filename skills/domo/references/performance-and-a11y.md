# Performance, Mobile Reliability & Accessibility

Beautiful motion is worthless if it drops frames on mid-range phones, breaks keyboard navigation, or ignores reduced-motion settings.

---

## 1. Reduced Motion (Layered Defense)

What information would disappear if the animation never ran? Put that information in the base layout. A stacked story might need to become a list. Shortening the animation alone would still leave panels stacked.

Enable optional motion inside a `gsap.matchMedia()` handler for `(prefers-reduced-motion: no-preference)`. Revert it when the preference changes. Give CSS effects the same scope and preserve focus indicators.

```css
@media (prefers-reduced-motion: no-preference) {
  .card { transition: transform 180ms ease-out; }
  .card:hover { transform: translateY(-2px); }
}
```

---

## 2. Compositor & Memory Hygiene

Moving a box with layout properties can force the browser to recompute its neighbors. For visual displacement, try transform and opacity first. Verify with [paint flashing and a trace](https://web.dev/articles/animations-guide). Masks, blur and large layers can still be expensive.

- **Temporary `will-change`:** Restore original styles on reveal completion. Never put permanent `will-change: transform, opacity` on dozens of cards.
- For continuous transforms, avoid rerendering the tree on every scroll event. React state can still represent a discrete change such as the active chapter.
- **Pause off-screen loops:** For continuous canvas, WebGL, or ambient keyframe loops, pause when outside the viewport via `IntersectionObserver` and when `document.hidden` fires on `visibilitychange`.
- **Canvas resolution.** Doubling pixel ratio quadruples pixel count at fixed CSS size. Compare text clarity and frame cost on target devices. Example caps follow.
  - WebGL scenes: `Math.min(window.devicePixelRatio, 1.75)`
  - High-density 2D particle canvases: `1.5` desktop, `1.25` mobile (scale particle counts down on narrow screens).

---

## 3. Refresh & Layout Shift Guards

Fonts, lazy images, and dynamic route content can shift trigger offsets after mount:

```ts
let disposed = false;
document.fonts?.ready.then(() => {
  if (!disposed) ScrollTrigger.refresh();
});
```

- Always give images and videos explicit aspect ratios or dimensions so `ScrollTrigger` measurements stay stable.
- Re-scope and revert motion cleanly when navigating between SPA views or dynamic tabs (`useGSAP(..., { dependencies: [route], revertOnUpdate: true })`).

---

## 4. Fallbacks for Real-World Viewports

- **Short viewports (e.g. `max-height: 540px` landscape phones):** Disable tall sticky storytelling stages and display the readable static grid.
- **No-JS / slow hydration:** Default CSS keeps content at `opacity: 1`. Only JS-triggered `gsap.from()` animates from hidden, after skipping above-the-fold elements.
- **WebGL failure:** Wrap canvas setup in error handling and listen for `webglcontextlost`; fall back smoothly to the static CSS layout.
- **Active videos:** Guard any `clip-path` film aperture reveal so `:not([data-revealing])`, `:focus-within`, and `:fullscreen` always resolve to `clip-path: none`.

---

## 5. Pre-Ship Verification Checklist

Test applicable behavior in a real browser (and ideally one physical phone) before shipping:

- [ ] **Position-linked effects:** Sample transforms/CSS vars at `0 → mid → end → 0` and verify exact return to rest values.
- [ ] **If using the Lenis handoff class:** Confirm `smooth-scroll-active` stays present on `<html>` **before, during, and after** wheel scrolling (verify Lenis didn't strip it).
- [ ] **Deep link reload:** Load `/#lower-section` directly; confirm nothing sits blank at `opacity: 0`.
- [ ] **Keyboard navigation:** Tab in both directions. Check that focus stays visible when layers change. In composite widgets, [test arrow keys](presets-and-easing.md#c-fast-forward-on-keyboard-focus) while focus stays in the input.
- [ ] **Reduced motion:** Toggle OS/DevTools `prefers-reduced-motion: reduce`; confirm instant readable layout with zero scroll hijack.
- [ ] **Mobile `390px`:** Confirm zero horizontal page overflow, native vertical inertia, smooth horizontal swipe on any `scroll-snap` strips, and no jumps when browser chrome collapses.
- [ ] **Console & media:** Zero runtime console errors, clean unmount with zero leaked ticker callbacks or observers.
