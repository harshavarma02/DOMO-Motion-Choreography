# Scroll timing in DOMO

A photo can keep moving after a page stops even if the browser renders every frame. Separately, a page can miss frames even when every animation follows its scroll position exactly. Diagnose the symptom before changing the easing.

## A wheel reversal in Chrome

[Run the browser setup](../README.md#verify), then run `node tests/scrub-comparison.mjs`. The [experiment](../tests/scrub-comparison.mjs) adds a numeric control to the [React fixture](../tests/fixture.tsx). Both elements follow the same Lenis scroll, hero, linear ease and 48 px travel. The DOMO hero uses direct scrub. The other element uses 0.6 seconds of catch-up.

Playwright sends a 480 px wheel delta, then a reverse delta once the page has moved at least 240 px. Each animation frame we read both computed Y transforms. A 600 px hero gives an expected Y of `-48 × clamp(scrollY / 600, 0, 1)`. Each result below is the largest absolute difference from that target during one reversal, in CSS pixels.

| Trial | Samples | Furthest scroll | Direct scrub | Numeric scrub |
| --- | ---: | ---: | ---: | ---: |
| 1 | 81 | 266 | 0.000 | 10.858 |
| 2 | 80 | 266 | 0.000 | 10.859 |
| 3 | 81 | 266 | 0.000 | 10.859 |
| 4 | 80 | 266 | 0.000 | 10.917 |
| 5 | 80 | 265 | 0.000 | 10.872 |

Recorded on Windows in headless Chrome 159.0.8154.108 at 1200 × 600, React 19.3.1 development Strict Mode, Lenis 1.3.32, GSAP 3.15.1 and Playwright 1.66.1. Values are rounded to 0.001 px. Sample timing varies across runs.

**Interpretation.** The median peak difference was 10.859 px for the numeric control. This is intentional follow-through, useful for decoration. A progress bar or precisely aligned label should use `scrub: true` and `ease: 'none'`. The [ScrollTrigger scrub reference](https://gsap.com/docs/v3/Plugins/ScrollTrigger/#scrub) explains the difference. A numeric value describes catch-up time, not a fixed input delay.

Both variants share Lenis. This experiment cannot isolate wheel-to-page latency, measure presentation time, establish FPS gains, or predict touch behavior. The README GIF is an illustration.

## Why the first comparison gave a misleading result

In the first five trials both layers aligned to three decimal places. The numeric control was effectively behaving like direct scrub. We reproduced it in a development build that registered ScrollTrigger inside a component's GSAP context.

1. [React Strict Mode](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development) runs an extra setup and cleanup cycle in development. [GSAP React](https://github.com/greensock/react#benefits) cleans up animations captured by the component context.
2. In the [GSAP 3.15.1 ScrollTrigger source](https://unpkg.com/gsap@3.15.1/ScrollTrigger.js), search for `_startup`. Numeric smoothing is bypassed during startup. A delayed call clears the flag after half a second.
3. We instrumented two temporary bundles. One second after mounting, the flag was still 1 with component registration and 0 with client module registration. This is consistent with cleanup canceling the delayed call. The result depends on registration order and GSAP version.
4. [DOMO now registers the plugin](../skills/domo/templates/gsap.ts) on the client before the component context opens. The experiment waits 750 ms to pass startup and checks public behavior without depending on private fields.

## Developer reports and checks

### A Next.js page waited seconds to scroll

In [Lenis discussion #342](https://github.com/darkroomengineering/lenis/discussions/342), the author reported a two to three second delay that disappeared after removing a smooth-scroll class on the root element. This was one application's result. [Lenis 1.3.32](https://unpkg.com/lenis@1.3.32/dist/lenis.mjs) explicitly requests instant scroll writes. Keep the CSS override for compatibility and compare with it disabled before blaming CSS.

### A dialog opened but the page kept moving

In [discussion #427](https://github.com/darkroomengineering/lenis/discussions/427), a Next.js developer reported background movement despite hidden body overflow. Clément Roche suggested nested scroll detection. Nested input handling and a page lock solve separate problems. [Lenis documents the per-event cost](https://github.com/darkroomengineering/lenis#considerations) of automatic detection.

The [DOMO browser test](../tests/browser.mjs) opens an overflow container with the body locked, wheels inside it, then wheels at its lower boundary and outside it. The container must scroll and the page must stay at zero. Also test native touch and keyboard navigation on the actual site.

### A mobile scene dropped frames while scrolling

In [discussion #431](https://github.com/darkroomengineering/lenis/discussions/431), a developer reported roughly 60 FPS at rest and 40 while scrolling a 3D scene. Enabling touch synchronization reportedly improved frame rate but introduced jumps. Their scene also used a scroller proxy. Those numbers cannot be attributed to Lenis alone or applied to DOMO.

For a page that stutters, repeat the same gesture with native scrolling, Lenis alone, then Lenis plus direct and numeric scrub. Keep the scene, viewport and device fixed. Record [Chrome Performance traces](https://developer.chrome.com/docs/devtools/performance/reference/) and compare frame duration, long tasks, layout and paint. Check [forced layout from interleaved reads and writes](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing) before changing easing.

### The last card never appeared

In our 600 px viewport, a short final row could never reach the old 92% reveal threshold before the page ran out of scroll. The test timed out with the card hidden. [ScrollTrigger's clamp feature](https://gsap.com/docs/v3/Plugins/ScrollTrigger/#start) bounds the trigger to reachable positions. With `clamp(top 92%)`, the same test completed and the card's original styles returned. Use GSAP 3.12 or newer for this syntax.
