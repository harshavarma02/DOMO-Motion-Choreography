# Presets, Parameter Ranges & Easing

Great motion feels calm and intentional because **different roles move differently** — not because everything bounces harder.

---

## 1. Tested Parameter Ranges

| Element Role | Property Delta | Duration / Scrub | Easing | Trigger |
|---|---|---|---|---|
| **Lenis wheel scroll** | — | `duration: 1.1–1.2s` | `1 - 2^(-10t)` (exp out) | Global |
| **Hero foreground copy** | `y: -40px` to `-65px` | `scrub: 0.6` | `none` (linear to scroll) | Hero `top top → bottom top` |
| **Hero focal visual / backdrop** | `yPercent: 8–12%`, `scale: 1.035–1.055` | `scrub: 0.6` | `none` | Hero `top top → bottom top` |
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
- **GSAP `none`:** always use `ease: 'none'` on scrubbed parallax so `scrub` smoothing owns the inertia cleanly.

---

## 2. Reveal Hygiene: Four Rules That Prevent Broken UX

### A. Never hide above-the-fold or deep-linked content
Before registering a `gsap.from(..., { opacity: 0 })` entrance, check its current position:

```ts
if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return;
```

If a user refreshes mid-page or opens `#experience`, every element at or above the viewport renders immediately at full opacity.

### B. Clean up GPU layers with `clearProps`
After a one-shot entrance completes, clear inline transform/opacity/filter/clipPath so the element returns to normal static rendering and doesn't hoard compositor memory or interfere with `:hover` transforms:

```ts
onComplete: () => {
  gsap.set(element, { clearProps: 'transform,opacity,visibility,filter,clipPath' });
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

### D. Keep mobile horizontal rails whole
For an `overflow-x: auto; scroll-snap-type: x mandatory` rail on narrow screens, **never** stagger individual cards inside it with `opacity: 0` — users swiping sideways could briefly see a blank card. Reveal the entire rail container as one unit on mobile, and cascade individual items only on desktop grid layouts.

---

## 3. When NOT to Use Heavy Blur or Scale

- Avoid animating `filter: blur(...)` continuously on large (`> 600px`) scrubbed elements; reserve subtle `blur(4–5px)` for short one-shot headline entrances or small masked accent layers.
- Never scale text containers below `0.97` or above `1.06` during scroll — extreme scaling softens anti-aliasing.
- For media with `object-fit: contain` (where edge lettering must never crop during an aperture reveal), invert the zoom direction (`1 - 2 * insetFraction`) anchored at `top center` so edge content stays inside the opening mask.
