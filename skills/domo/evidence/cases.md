# Evidence from scroll problems

## What did the experiments establish?

**Reversing a wheel gesture.** Two layers shared Lenis, the same 600 px section and 48 px of linear travel. In five headless Chrome trials, the median peak distance from the intended position was 10.859 CSS px with 0.6 s numeric scrub and 0.000 px with direct scrub, rounded to three decimals. Both layers used the same input. This isolates playhead catch-up in that fixture. It cannot show whether Lenis improved input latency or whether the browser presented every frame.

The first comparison showed almost no difference. Registering ScrollTrigger inside a React component context affected startup behavior in the development fixture. Moving registration outside that context changed the result. Check initialization and cleanup before generalizing a surprising measurement. [Trial data, versions and investigation](https://github.com/harshavarma02/DOMO-Motion-Choreography/blob/59bf719ee01dc293cf66e3b50e73a41063e48570/docs/scroll-timing.md).

**A wider gallery.** In [the native rail test](https://github.com/harshavarma02/DOMO-Motion-Choreography/blob/59bf719ee01dc293cf66e3b50e73a41063e48570/tests/gallery.mjs), a 1060 px card lost 100 px at left alignment in a 960 px viewport. At 1160 px the entire card fit, yet its start stopped 100 px short. Reflow fixed the narrow case. Trailing space fixed the wide case. Tab and Shift+Tab were checked at 960 px. The fixture uses fixed sizes and left-to-right text. [Derive the feasible positions](../principles/geometry.md#can-the-last-card-fit-and-align) again for your layout.

The repository includes [setup and test commands](https://github.com/harshavarma02/DOMO-Motion-Choreography/tree/59bf719ee01dc293cf66e3b50e73a41063e48570#verify). In a skill-only installation, reproduce the relevant behavior on the target page. Keep published measurements separate from observations on that page.

## A passing link check hid a missing print

In the Forma gallery exercise, six implementations passed the original link check in desktop Chrome. At a 390 × 844 viewport, a new check found that five showed at most 3% of the linked print. Each still showed the correct control. The version built with DOMO showed 0% when opening the URL and 100% when resizing with the same control focused.

The revised example [keeps the control and its context together](../judgment/decisions.md#what-should-still-be-in-view). It accounts for the fixed header, handles initial fragment positioning and prioritizes the link if the group is too tall. Both paths showed the whole print in the same narrow Chrome viewport. This was a targeted repair after seeing the test cases. It cannot establish a ranking of agent skills or behavior on a physical phone.

## A proposed check for chapter links

For the [header example](../judgment/decisions.md), record the heading's top and the header's bottom relative to the same viewport after a direct link settles. A negative difference means the heading starts behind the header when both overlap horizontally. Repeat with animation disabled and at larger text sizes. If the gap stays negative, investigate the destination. If it only turns negative during motion, inspect timing. This is a diagnostic proposal, separate from the measured cases above.

## When the report is simply “lag”

Keep the device, page and gesture fixed. Record the original behavior. Change one variable and predict what should disappear.

| Observation | Discriminating test | What the result would mean |
| --- | --- | --- |
| The page keeps moving after a wheel gesture | Compare native and smoothed wheel input with the same scene. Also drag the scrollbar. | A difference confined to wheel input points toward input handling. Check for device momentum too. |
| The page stops but a layer keeps moving | Compare actual offset, trigger progress and animation progress. Temporarily use direct scrub. | If only animation progress kept changing, investigate follow-through. Changing wheel settings would affect the whole page. |
| The motion jumps even with direct scrub | Capture a [browser trace](https://developer.chrome.com/docs/devtools/performance/reference/) and repeat with the expensive layer disabled. | Compare missed frames, scripting, layout and paint. A shorter tween cannot recover a missed frame. |
| A dialog scrolls but the page moves at its boundary | Test inside, at both edges and outside the dialog. Check keyboard and touch separately. | Routing input to the dialog and locking the background are separate responsibilities. |

Real reports give hypotheses. In [Lenis #427](https://github.com/darkroomengineering/lenis/discussions/427) the maintainer suggested nested scroll detection for a modal. In [#431](https://github.com/darkroomengineering/lenis/discussions/431) the reporter saw better frame rates with touch synchronization but also jumps in a 3D scene. Neither case establishes a universal configuration. Reproduce the symptom on the target page before adopting a workaround.
