# Presets, Parameter Ranges & Easing

Choose the effect from the reader's task. These example values assume room to move. Check [image coverage and trigger reachability](../principles/geometry.md) before using them. For six items with a 0.3 s budget before the last begins, five gaps allow 0.06 s each. If the item count grows, cap the delay or show the group together.

---

## 1. Suggested Starting Points

| Element Role | Property Delta | Duration / Scrub | Easing | Trigger |
|---|---|---|---|---|
| **Lenis wheel scroll** | — | `duration: 1.1–1.2s` | `1 - 2^(-10t)` (exp out) | Global |
| **Hero foreground copy** | `y: -40px` to `-65px` | `scrub: true` | `none` (linear to scroll) | Hero `top top → bottom top` |
| **Hero focal visual / backdrop** | `yPercent: 8–12%`, `scale: 1.035–1.055` | `scrub: true` | `none` | Hero `top top → bottom top` |
| **Masked headline (word rise)** | `y: 105% → 0%`, `opacity: 0 → 1` | `0.60–0.65s`, `0.05–0.07s` stagger | `expo.out` | Load or `top 90%` (keep `<= 8` words) |
| **Section heading (soft blur + rise)** | `y: 25–45px`, `opacity: 0`, optional `blur(5px)` | `0.85–1.1s` | `power3.out` | `top 92–94%`, `once: true` |
| **Supporting copy & actions** | `y: 20–26px`, `opacity: 0` | `0.75–1.0s`, `0.06–0.09s` stagger | `power3.out` | `top 92–94%`, `once: true` |
| **Staggered cards / list rows** | `y: 20–30px`, `opacity: 0` | `0.7–0.9s`, `0.06–0.09s` stagger (cap total delay `<= 0.35s`) | `power3.out` | `top 92%`, `once: true` |
| **Hairline / rule draw** | `scaleX: 0 → 1` (`transformOrigin: left`) | `1.2–1.5s` | `power3.inOut` | `top 95%`, `once: true` |
| **Ambient / background layer** | CSS custom property `translate3d` | `scrub: 0.7–0.85` | `none` | Section entry → exit |
| **Micro-interactions (hover / press)** | `translateY(-2px)` or `scale(0.97)` | `150–300ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | CSS `:hover` / `:active` |
| **Decorative orbit / emblem drift** | `rotate: 20–35deg` | `scrub: 0.7` | `none` | Section `top bottom → bottom top` |

### Easing cheatsheet

- **CSS `--ease-expo`:** `cubic-bezier(0.16, 1, 0.3, 1)` — crisp settle with zero cartoon bounce.
- **CSS `--ease-smooth`:** `cubic-bezier(0.4, 0, 0.2, 1)` — balanced transitions for opacity/color.
- **GSAP `power3.out`:** reliable default for entrances (starts quick, lands softly).
- **GSAP `expo.out`:** dramatic editorial settle for masked headlines.
- **GSAP `none`:** use a linear ease for proportional travel. A nonlinear curve can still reverse exactly. Numeric scrub adds time dependence.

---

## 2. Reveal Hygiene: Four Rules That Prevent Broken UX

### A. Never hide above-the-fold or deep-linked content
For document scrolling, check the current position before registering a `gsap.from(..., { opacity: 0 })` entrance:

```ts
if (element.getBoundingClientRect().top < window.innerHeight) return;
```

This skips elements already at or above the viewport when setup runs. Test scroll restoration that happens later. For a nested scroller, measure against its visible bounds and configure the trigger's scroller consistently. A selector scope alone does neither.

Use `start: 'clamp(top 92%)'` for below-fold entrances so the last item can reveal even on short pages.

### B. Restore styles after an entrance

For a one-shot `gsap.from()` reveal, restore the pre-animation styles on completion. A broad `clearProps` can remove styles owned by the page.

```ts
onComplete(this: gsap.core.Tween) {
  this.revert();
  focusTweens.delete(element);
}
```

### C. Fast-forward on keyboard focus
Keyboard users tabbing into an element mid-reveal must never focus invisible content:

```ts
const handleFocusIn = (event: FocusEvent) => {
  if (!(event.target instanceof Node)) return;
  for (const [el, tween] of focusTweens) {
    if (el.contains(event.target)) tween.progress(1);
  }
};
```

**When focus stays in the input.** In a search dialog, arrow to a result outside the visible list. If the input uses `aria-activedescendant`, the active option can change without a new `focusin`. Disable just the row reveal and try again. If the option remains clipped, check the list's own scroll offset. Keep options visible by default and bring the active option into view when selection moves, as in the [WAI combobox example](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/).

### D. Keep mobile horizontal rails whole
For an `overflow-x: auto; scroll-snap-type: x mandatory` rail on narrow screens, **never** stagger individual cards inside it with `opacity: 0` — users swiping sideways could briefly see a blank card. Reveal the entire rail container as one unit on mobile, and cascade individual items only on desktop grid layouts.

---

## 3. When NOT to Use Heavy Blur or Scale

- Avoid animating `filter: blur(...)` continuously on large (`> 600px`) scrubbed elements; reserve subtle `blur(4–5px)` for short one-shot headline entrances or small masked accent layers.
- Never scale text containers below `0.97` or above `1.06` during scroll — extreme scaling softens anti-aliasing.
- For media with `object-fit: contain` (where edge lettering must never crop during an aperture reveal), invert the zoom direction (`1 - 2 * insetFraction`) anchored at `top center` so edge content stays inside the opening mask.
