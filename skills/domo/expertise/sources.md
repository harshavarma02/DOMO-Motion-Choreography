# Where to look before building

Start with the question that would change the implementation. Read the relevant section, then return to the page. A working project example can settle a routine question without a new search or dependency.

## Would motion help the reader?

[Val Head’s overview of Designing Interface Animation](https://valhead.com/books/) describes how movement can convey cause, direct attention and preserve orientation. Compare a static version with the proposed transition. If a reader must track a selected card as it expands, keeping that card visually continuous may help. If they are comparing prices, moving the columns may make the task harder.

For nonessential parallax, see [W3C on animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html). Test whether the same information is available when motion is disabled. For keyboard navigation, [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) explains the minimum visibility requirement. Aim to show the whole control and its focus indicator.

## Can the browser express the relationship?

For a gallery, try ordinary overflow and [CSS Scroll Snap §5.2](https://www.w3.org/TR/css-scroll-snap-1/#scroll-snap-align) before calculating destinations in JavaScript. Check oversized items and unreachable alignments. For a reveal, use the [view timeline visualizer](https://scroll-driven-animations.style/tools/view-timeline/ranges/) to compare a subject shorter and taller than its scrollport. [Chrome’s scroll animation guide](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) explains how view progress differs from progress through an entire scroller. Check target browser support and leave a readable fallback.

## Does GSAP already solve this?

Use the [official GSAP skills](https://github.com/greensock/gsap-skills) as optional implementation references. Choose by the uncertainty at hand.

| Question | Relevant skill | Check on the page |
| --- | --- | --- |
| Who controls the playhead? | `gsap-timeline`, `gsap-scrolltrigger` | Reverse while a child animation is running. [GSAP explains why a parent timeline and a separate scrub can conflict](https://gsap.com/resources/st-mistakes/). |
| Can a navigation link reach a pinned target? | `gsap-scrolltrigger` | Try [getScrollLookup](https://gsap.com/docs/v3/HelperFunctions/helpers/getScrollLookup/) before writing your own lookup. Check the final target after resize. |
| Can a built-in mapping replace a custom helper? | `gsap-utils` | Compare [mapRange](https://gsap.com/docs/v3/GSAP/UtilityMethods/mapRange%28%29/) with the intended endpoints. Decide separately what to do outside the interval or when it has zero width. |
| Why does an effect run twice? | `gsap-react` | Check [useGSAP cleanup](https://github.com/greensock/react) on remount and dependency changes. Count active triggers after navigation. |
| Does a scene miss frame deadlines? | `gsap-performance` | Use [the browser rendering explanation](https://web.dev/articles/smoothness) and compare traces before and after disabling one layer. |

An example may assume a full-window panel or equal card widths. Check units against [GSAP CSSPlugin](https://gsap.com/docs/v3/GSAP/CorePlugins/CSS/). A measured 300 px shift belongs in `x`. An `xPercent` of 300 moves the element three times its own reference width.

## Which parts of an example transfer?

For a group entrance, [Emil Kowalski’s choreography guide](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md) asks what should lead and what can stay still. Try interrupting it halfway. The next action should still work. For a stutter, the [performance guide](https://github.com/emilkowalski/skills/blob/main/skills/animation-performance/SKILL.md) gives a separate diagnostic process.

If the design calls for wheel smoothing, consult [the Lenis authors’ integration guide](https://github.com/darkroomengineering/lenis/blob/main/skills/lenis/SKILL.md). Identify the callback that already advances the instance before adding a ticker. For native alternatives, compare [Chrome’s scrollytelling guide](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-behaviors/scrollytelling.md), especially its feature detection and fallback examples.

[Meng To’s cinematic storytelling examples](https://github.com/MengTo/Skills/blob/main/agent-skills/web-design/cinematic-scroll-storytelling/SKILL.md) offer visual ideas. A settling backdrop can work behind stationary copy. Applying the same settling time to a cursor-aligned annotation can separate it from its target. Keep the visual idea only where the relationship still holds.

For custom pointer damping, [Rory Driscoll derives the exponential response](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/). His decay rate λ equals 1 / τ in [the phase example](../references/sticky-storytelling.md). With time measured in milliseconds, τ = 95 ms means λ = 1/95 per millisecond. Check that two half-steps equal one full step for a fixed target. This model does not specify how a library implements numeric scrub.

If sources disagree, isolate the disputed behavior in the installed version. State the example’s assumptions, the observed result and the decision it changes. A reported workaround is a useful experiment only when its conditions resemble the current page.
