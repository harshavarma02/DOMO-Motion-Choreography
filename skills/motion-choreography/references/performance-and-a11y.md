# Performance, Mobile Reliability & Accessibility

Beautiful motion is worthless if it drops frames on mid-range phones, breaks keyboard navigation, or ignores reduced-motion settings.

---

## 1. Reduced Motion (Layered Defense)

Protect users at **both** the JS and CSS layers:

1. **JS layer:** Gate Lenis, ScrollTrigger parallax, and staggered reveals inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. Reverting the matchMedia restores static layout cleanly if the OS preference toggles live.
2. **CSS layer:** Include a calm global baseline so non-GSAP transitions and keyframes stop immediately:

```css
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto !important;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

*(Keep essential focus rings and instant state changes intact — only shorten motion.)*

---

## 2. Compositor & Memory Hygiene

- **Animate only compositor-safe properties:** `transform` (`x`, `y`, `scale`, `rotate`), `opacity`, and restrained `clip-path`.
- **Never animate layout properties on scroll:** `top`, `left`, `width`, `height`, `padding`, `margin`.
- **Temporary `will-change`:** Let GSAP clear inline styles on reveal completion (`clearProps`). Never put permanent `will-change: transform, opacity` on dozens of cards.
- **No React `setState` on scroll:** Write directly to DOM transforms or CSS custom properties via GSAP / `requestAnimationFrame`.
- **Pause off-screen loops:** For continuous canvas, WebGL, or ambient keyframe loops, pause when outside the viewport via `IntersectionObserver` and when `document.hidden` fires on `visibilitychange`.
- **Cap pixel ratio on canvases:**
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

Test every item in a real browser (and ideally one physical phone) before shipping:

- [ ] **Reversibility:** Sample transforms/CSS vars at `0 → mid → end → 0` and verify exact return to rest values.
- [ ] **No competing timelines:** Confirm `smooth-scroll-active` stays present on `<html>` **before, during, and after** wheel scrolling (verify Lenis didn't strip it).
- [ ] **Deep link reload:** Load `/#lower-section` directly; confirm nothing sits blank at `opacity: 0`.
- [ ] **Keyboard navigation:** Tab through every section; confirm focused items fast-forward immediately and inactive sticky layers carry `inert`.
- [ ] **Reduced motion:** Toggle OS/DevTools `prefers-reduced-motion: reduce`; confirm instant readable layout with zero scroll hijack.
- [ ] **Mobile `390px`:** Confirm zero horizontal page overflow, native vertical inertia, smooth horizontal swipe on any `scroll-snap` strips, and no jumps when browser chrome collapses.
- [ ] **Console & media:** Zero runtime console errors, clean unmount with zero leaked ticker callbacks or observers.
