# What must the reader keep track of?

Name the task in the reader’s words. “I want to see where my plan went when I sorted by price” and “I want to compare three plans” can describe the same screen. They call for different motion.

## Following one thing

When sorting, keep the chosen plan’s name, selection marker and price together. A continuous path may help the reader follow it into its new row. If several paths cross, try moving only the selected item or keeping a persistent highlight. The highlight still works when someone skips the transition.

**Test the claim.** Ask someone to locate the selected plan after sorting. Compare errors and time to find it with an immediate reorder that retains the highlight. If the highlight alone works as well, the movement has no demonstrated tracking benefit.

[Heer and Robertson](https://idl.uw.edu/papers/animated-transitions) found that animated transitions improved perception in some chart tasks. The plan example applies that idea as a hypothesis. Their experiments did not test pricing pages.

## Comparing several things

If the question is “Which plan covers both features?”, replacing one plan with another makes the reader remember the first while inspecting the second. Keep the relevant rows visible together. On a narrow screen, let readers select two plans and compare just the differing features. A perfectly smooth sequence can still hide the evidence they need.

[Robertson and colleagues](https://www.microsoft.com/en-us/research/publication/effectiveness-of-animation-in-trend-visualization/) found faster trend analysis with static displays and better accuracy with side-by-side plots than with animation. These studies address different tasks. Following an item through change and comparing several states place different demands on the reader.

## Keeping your place

In [Klein and Bederson’s 2005 study](https://www.cs.umd.edu/~bederson/images/pubs_pdfs/p1965-klein.pdf), 20 participants used arrow keys to move exactly three lines at a time. Mean reading task time was 5.3% shorter with a 300 ms transition than with an instant jump. That result concerns discrete keyboard steps. It gives no preferred duration for continuous wheel input, touch momentum or GSAP scrub.

On a real article, compare native scrolling with the proposed change. Ask readers to resume at the next line after a stop. Count skipped or repeated lines. Separately, check whether a quick reversal leaves the paragraph drifting. A browser trace can reveal missed frames. It cannot tell you whether someone lost their place.

## What survives when motion stops?

Turn on reduced motion mid-transition. Keep the selected plan identifiable, the comparison readable and the focused control visible. For a pinned sequence, that may mean returning panels to document flow. Test a direct link and Tab in both directions. A visible focus ring on an offscreen card helps nobody.

[WCAG 2.3.3 (AAA)](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) addresses disabling nonessential interaction motion. [WCAG 2.4.11 (AA)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) concerns focused components entirely hidden by author content. Aim to show the whole control and its focus ring.
