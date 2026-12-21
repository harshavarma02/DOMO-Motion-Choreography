# What should happen when the reader stops?

Two readers reach the same paragraph. One dragged the scrollbar down. The other scrolled back up. Assume the layout stayed fixed. Which parts of the page should look identical?

## A reading indicator

Decide what the number means. A marker tracking a paragraph's top edge measures something different from a bar showing how far the reader has traveled through an article. Neither tells you how much they read.

Suppose the bar starts when the article top meets the viewport top and ends when its bottom meets the viewport bottom. In the same scroll container, let the article begin at offset 300, have height 1800, and let the viewport height be 600. The last screen starts at 300 + 1800 − 600 = 1500. The reader can travel 1200 pixels within the article.

At offset 900 the reader has covered 600 of those 1200 pixels. The bar belongs at 50%. Subtracting the start removes the page header. Dividing by the travel distance makes the fraction independent of article length.

    progress = clamp((offset − start) / (end − start), 0, 1)

If the whole article fits on one screen, there is no positive travel interval. Omit the travel indicator or choose a different meaning. Substituting a tiny denominator would produce a plausible number for a question that no longer makes sense.

Use the actual scroller's offset. A wheel event can zoom, and keyboard navigation can scroll without a wheel event. See [MDN on wheel events](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event).

**Change one assumption.** Open a 200 px accordion above the article. At the same offset of 900 the new fraction is 400 / 1200, about 33%. Browser scroll anchoring may also move the offset, so read it again. [ScrollTrigger.update() and refresh()](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh%28%29/) answer different questions. Update samples position against existing bounds. Refresh recalculates the bounds after layout changes. Refreshing on every scroll wastes work and leaves the underlying layout shift unexplained.

## A photograph beside the indicator

Suppose the photo moves up 48 px over the same interval. At halfway a linear mapping gives −24 px. A quadratic mapping gives −12 px because 0.5 squared is 0.25. Both give exactly the same answer on the way back. **A curve changes where the photo belongs. Catch-up changes when it arrives.**

If a label must point to a detail on that photo, put both in the same moving wrapper or derive both from the same displayed progress. A numeric scrub on the photo alone can detach the label during reversal. If the photo is decorative, a little follow-through may fit. In [GSAP's ScrollTrigger documentation](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), compare `scrub` and `onUpdate`. With catch-up, the animation can keep updating after trigger progress stops changing.

**Will the crop hold?** A centered 400 px image scaled to 1.05 inside a fixed 400 px high mask becomes 420 px tall. That leaves 10 px spare at each edge. Moving it down 40 px exposes 30 px at the top. For centered scaling, each edge gets half the extra height. A 40 px displacement requires at least 480 px of image height at that point. Check the crop at intermediate positions too, especially if scale and travel use different curves. If scaling cuts off the subject, reduce travel or leave it still.

## A citation at the end of the article

Once the reader reaches a citation, it should stay available when they return. A reveal can remember that it played. A scrubbed fade could hide it again.

Can the reveal even start? In a 600 px viewport, a final 30 px row flush with the document bottom reaches a top coordinate of 570 px at maximum scroll. A threshold of 92% is 552 px. The page runs out of travel 18 px early. For essential text, leave it visible. For an optional entrance, GSAP 3.12+ supports `clamp(top 92%)`. Test the shortest page, direct links and keyboard focus. A reachable threshold alone does not guarantee timely access.

## Can the last card fit and align?

A reader wants each card to align left and remain fully visible. Take a left-to-right rail with no gaps or padding. Its three cards are 520, 880 and 1060 px wide. The last card starts at 1400 px. Its right edge is at 2460 px.

Work backward from the desired view. For an offset `s` and visible width `W`, the reader sees the interval from `s` to `s + W`. To see the entire last card, we need `s ≤ 1400` and `s ≥ 2460 − W`. Left alignment adds `s = 1400`. The rail can travel at most `max(0, 2460 − W)`.

| Visible width | Maximum travel | What happens |
| ---: | ---: | --- |
| 960 px | 1500 px | At 1400 the last 100 px are clipped. At 1500 the first 100 px are clipped. No offset shows the whole card. |
| 1060 px | 1400 px | Both edges align at the end. |
| 1160 px | 1300 px | The whole card fits, but its left edge stops 100 px short of the requested position. |

If the content can reflow, cap the card at the rail width. If left alignment matters on wider screens, add trailing space equal to the spare width. Otherwise accept end alignment. For a detailed illustration that must keep its size, let readers pan or offer a larger view. [CSS Scroll Snap](https://www.w3.org/TR/css-scroll-snap-1/#scroll-snap-align) describes oversized areas and unreachable positions. Snapping cannot make a 1060 px image fit into 960 px.

If the design also requires vertical scrolling to move the rail sideways, measure the resulting travel after layout. For one horizontal pixel per vertical pixel, use that distance as the vertical interval and translate from zero to its negative in pixels. Skip the effect when travel is zero. Equal progress steps miss unequal card starts. At 960 px, halfway through the original travel is 750 px, already 230 px past card two.

Test Tab and Shift+Tab from outside the visible area. A fully opaque button may still be clipped. Native overflow can bring focus into view. A transformed track needs an explicit way to reach offscreen controls or a layout that keeps them accessible.

## When the report is simply “lag”

Keep the device, page and gesture fixed. Record the original behavior. Change one variable and predict what should disappear.

| Observation | Discriminating test | What the result would mean |
| --- | --- | --- |
| The page keeps moving after a wheel gesture | Compare native and smoothed wheel input with the same scene. Also drag the scrollbar. | A difference confined to wheel input points toward input handling. Check for device momentum too. |
| The page stops but a layer keeps moving | Compare actual offset, trigger progress and animation progress. Temporarily use direct scrub. | If only animation progress kept changing, investigate follow-through. Changing wheel settings would affect the whole page. |
| The motion jumps even with direct scrub | Capture a [browser trace](https://developer.chrome.com/docs/devtools/performance/reference/) and repeat with the expensive layer disabled. | Compare missed frames, scripting, layout and paint. A shorter tween cannot recover a missed frame. |
| A dialog scrolls but the page moves at its boundary | Test inside, at both edges and outside the dialog. Check keyboard and touch separately. | Routing input to the dialog and locking the background are separate responsibilities. |

Real reports give hypotheses. In [Lenis #427](https://github.com/darkroomengineering/lenis/discussions/427) the maintainer suggested nested scroll detection for a modal. In [#431](https://github.com/darkroomengineering/lenis/discussions/431) the reporter saw better frame rates with touch synchronization but also jumps in a 3D scene. Neither case establishes a universal configuration. Reproduce the symptom on the target page before adopting a workaround.
