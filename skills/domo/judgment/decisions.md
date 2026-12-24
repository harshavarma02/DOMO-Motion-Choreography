# When should the solution change?

“Make our chapter navigation smoother.” The active chapter changes too early and a link sometimes lands under the sticky header. A teammate suggests adding Lenis. What would that change?

## Separate the two complaints

Watch the page after it settles. If the heading ends up under the header even with a direct link and no animation, the destination is wrong. Wheel smoothing changes how the reader gets there. It cannot uncover a heading at the same final offset.

Suppose the heading is at 900 px in the scroller and a fixed header covers the top 80 px. The intended offset is 820 px. Check all three choices against the same outcome.

| Approach | When it fits | What would rule it out? |
| --- | --- | --- |
| Native fragment link with [scroll padding](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-padding-block-start) on the scroller | Ordinary headings share a header. Keep link history and native navigation. | The heading is inside a transformed sequence and its layout position no longer represents the visible chapter. |
| Use the existing pinned timeline to find the destination | Chapters occupy different times in one pinned scene. Look at [GSAP's lookup helper](https://gsap.com/docs/v3/HelperFunctions/helpers/getScrollLookup/) and verify against actual chapter positions. | Two chapters share a layout position and differ only by opacity. Use an explicit timeline label for each chapter instead. |
| Change wheel response | After destinations are correct, readers still want controlled follow-through on wheel input. | The problem occurs on keyboard jumps alone, or disappears when the header is removed. |

Use the visible reading edge to decide which chapter is active. If the new chapter starts below the header, highlighting it just because it entered at the bottom of the screen may be premature. If the intended label means “coming next”, that same behavior may be right. Confirm which meaning the design promises.

## Change the premise

With 700 px of available scroll, the requested 820 px offset is unreachable. The heading will sit 200 px below the viewport top at the end. It is visible. If visibility is the goal, accept the remaining space and account for the last chapter in the active indicator. If precise alignment is essential, the layout needs 120 px more travel. Easing cannot supply that space.

Now enlarge the text until the header wraps. Measure the new obstruction in the correct scroller. Avoid counting it twice through both scroll padding and target margins. Check a direct URL, keyboard activation, Back, and a return from below. If smooth navigation is optional, the same heading should remain visible with reduced motion.

## What should still be in view?

Imagine opening a shared link to the third print in an exhibition. The browser focuses “View Echo” directly below the header. The link works, but the whole print sits above the screen. The target for keyboard focus is the link. The useful visual destination is the print with its caption.

Prefer an ordinary fragment on the meaningful group when you control the markup. Reserve space for fixed UI. If an existing URL targets a control, keep its identity and check the enclosing group's bounds. Center the group only when it fits and the navigation calls for it. If it cannot fit, protect the control and its focus ring, then keep the surrounding content reachable. Avoid pulling the page back to a selected item during ordinary scrolling.

Try the same destination by two routes.

- Open a fresh link at a narrow width. Check the visible bounds after the browser finishes fragment navigation. A resize-only fix can miss this path.
- Tab to the item on a wide screen, switch on reduced motion, then resize. Confirm that the same item remains identifiable and its control stays visible. Initial anchor handling alone cannot cover this path.

For a long document the relevant unit might be a sentence. If text above the sentence can change inside a paragraph, saving the paragraph's position alone may lose the reader's line. Try inserting text and check the marked phrase itself.

## Challenge the advice, including this example

An API example tells you how to implement a behavior. It cannot establish that the behavior solves this page's problem. Look for the smallest change that separates explanations. A successful direct jump with native scrolling weakens the case for a layout fix if the bug occurs only during an animated transition. In that case, compare the selected chapter, actual position and playhead during the transition.

Explain the decision in terms the reader can verify. For example, “The link lands behind the header even with animation disabled. I’ll reserve the header’s height in the scroller and check the final chapter after resizing.” Only claim that observation if you made it.
