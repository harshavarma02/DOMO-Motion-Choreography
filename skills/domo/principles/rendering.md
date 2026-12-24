# Why can a page scroll smoothly while its progress bar stutters?

Imagine a fixed reading bar driven by JavaScript. You drag the scrollbar. Paragraphs glide past, the bar freezes, then it catches up. Every logged value of `scrollTop` correctly predicts the width of the bar in that callback. How can both observations be true?

## A callback only sees the frames it gets

On a native scrolling path, the browser's compositor can move previously drawn content while the main thread is busy. The bar needs JavaScript to calculate its next value. The browser can therefore show a new paragraph position with an old bar value in a [partially presented frame](https://developer.chrome.com/docs/devtools/performance/reference/). A callback that ran late can calculate the right answer and miss the moment it mattered.

The [rendering pipeline](https://web.dev/articles/rendering-performance) explains where the time can go. Style determines how elements look. Layout resolves positions and sizes. Paint records drawing commands, rasterization makes pixels, and compositing assembles the layers. The browser can reuse work between frames. Changing the bar's width may require layout. Scaling a filled strip from its left edge can reuse its pixels. **A JavaScript-driven transform still needs JavaScript to deliver each new value.**

## Which explanation survives a test?

Record the same gesture on the same device in Chrome's Performance panel. Zoom into the visible freeze. Compare Frames with the Main track. A partial frame alone cannot identify the delayed element.

**If the bar keeps easing forward after scrolling stops**, compare the animation playhead with its target. Switch only numeric scrub to direct scrub. If the tail disappears, the design allowed catch-up. This result says nothing about frames missed during the gesture.

**If the trace shows repeated layout inside the scroll callback**, inspect the order of operations. Updating the bar's width and then reading the article height can force the browser to resolve layout immediately. [Read geometry before changing styles](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing). Repeat the recording. If layout work falls but the freeze remains, that work explains only part of the cost.

**If a long unrelated task overlaps the freeze**, keep the article and workload unchanged. For a bar representing the entire page in a supporting browser, compare an equivalent linear [CSS scroll timeline](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) driving `scaleX`. An eligible animation can progress off the main thread. A root timeline would give the wrong answer for a single chapter in a longer document. Preserve the meaning of the indicator when comparing implementations.

If both versions stall, look at paint and raster work around the same frames. Temporarily remove a large filtered backdrop while preserving its layout. A cheaper backdrop is useful evidence only if the original symptom also changes.

Report what the test measured. Samples of computed styles can verify the scroll mapping. [Frame presentation](https://web.dev/articles/smoothness) needs separate evidence. If the only available data is a callback log, leave display smoothness unresolved.
