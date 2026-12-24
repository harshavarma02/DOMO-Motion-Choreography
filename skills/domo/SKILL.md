---
name: domo
description: Design and diagnose scroll-linked motion in React and Next.js. Use for smooth scrolling, parallax, sticky stories, scroll reveals, masked headings, Lenis or GSAP ScrollTrigger integration, and lag or jitter. Choose native scrolling, CSS or JavaScript based on the interaction.
---

# DOMO — Motion Choreography

Start with the person using the page. What should they be able to follow, compare or control? A label pointing to a moving object must stay attached. A decorative shadow can trail it. If movement makes a paragraph harder to read, leave the paragraph still.

Inspect the existing page before choosing a library. For a bug, reproduce the symptom and identify an observation that could disprove your explanation. If you cannot reproduce it, distinguish a hypothesis from a finding.

**Check what the destination means.** A link can be visible while the print it names is offscreen. Compare [arriving from a fresh URL and changing layout in place](judgment/decisions.md#what-should-still-be-in-view). Use the reader's task to decide what must stay together.

## Where is the uncertainty?

Follow the link that could change the decision. For a straightforward task, the existing implementation may already answer it.

| Layer | Question | Start here |
| --- | --- | --- |
| Principles | What must the reader follow, and what can the page actually show? | [Intent and perception](principles/intent-and-perception.md) · [Geometry](principles/geometry.md) · [Browser rendering](principles/rendering.md) |
| Existing expertise | Has the browser or a library already solved this? | [Standards, GSAP helpers and design research](expertise/sources.md) |
| Engineering judgment | Which assumption changes the choice? | [Compare alternatives on the same page](judgment/decisions.md) |
| Evidence | What was observed, and what would disprove the diagnosis? | [Developer reports, experiments and limits](evidence/cases.md) |

## Should the same scroll position show the same frame?

Assume the layout is unchanged. Approach the same spot from both directions, then jump there with a link.

- **Yes, immediately.** Derive the frame from the current position. For a positive travel interval, subtract its start from the offset and divide by its length. Clamp the fraction to [0, 1]. A reading bar usually needs a linear mapping. A reversible scene can use a nonlinear curve and still land on the same frame.
- **Yes, after settling.** The design allows some history to affect the frame. Decide which layer may trail and watch it reverse. Keep labels and their targets together.
- **No, the event already happened.** A one-time entrance can finish and stay finished. Focus, direct links and restored scroll positions should reveal the content immediately.

If the user only needs feedback on hover, press or focus, the interaction itself supplies the state. A CSS transition may be enough.

## Where does the behavior come from?

**Input moves a scroller.** Identify which element actually scrolls. Compare wheel, keyboard, touch and anchor navigation. Native scrolling can drive CSS timelines or ScrollTrigger directly. Consider Lenis when the design calls for a particular wheel response. A shared ticker coordinates callbacks. It cannot make expensive frames cheaper.

**Geometry gives position meaning.** Find the reachable start and end in the same coordinate system. What if the section fits on screen? What moves when a font loads or a panel opens? For [sticky stories](references/sticky-storytelling.md), derive the available travel before assigning phases.

**The mapping moves the element.** Choose the simplest mechanism that expresses the relationship in the target browsers. A CSS scroll timeline can drive a single property. A GSAP timeline can coordinate several tracks. Direct scrub ties playhead progress to scroll. Numeric scrub allows catch-up. Give each property one clear owner, or compose independent transforms on nested elements.

**Rendering takes time.** If the position is correct but frames are missing, profile the actual scene. Compare the same gesture with one layer removed. Inspect scripting, layout and paint before changing easing. See [performance and accessibility](references/performance-and-a11y.md).

## Check the decision against the source

Start with the project's existing solution. If it already meets the reader's needs, preserve it. If GreenSock's official skills are available, use the relevant one for GSAP implementation. DOMO also works without them.

Check version-sensitive behavior against the installed package and primary docs. Test the assumption most likely to break when the content, device or layout changes. If a source is unavailable, identify what still needs verification.

- Does a callback follow the scroller or the animation? Compare [ScrollTrigger scrub and onUpdate](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).
- Did the position change or did the layout change? Compare [update and refresh](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh%28%29/).
- Who advances the scroll instance and handles nested gestures? Check [Lenis options](https://github.com/darkroomengineering/lenis#settings) and the [integration example](references/lenis-gsap-integration.md).
- What survives navigation or a live preference change? Check [GSAP React cleanup](https://github.com/greensock/react) and [matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/).

Treat issue reports as leads. In a diagnosis, cite the behavior that matters and explain how the local observation supports or challenges it.

## Adapt the examples

Use only the pieces the page needs. [Timing ranges](references/presets-and-easing.md) are suggestions. Derive travel from available space, stagger from how long the last item can wait, and breakpoints from where the layout stops working.

- [ScrollChoreography](templates/ScrollChoreography.tsx) works with native scrolling. Scope triggers to the view and revert them on teardown. [MaskedHeading](templates/MaskedHeading.tsx) illustrates a timed entrance.
- [SmoothScroll](templates/SmoothScroll.tsx) adds optional wheel smoothing. Reuse an existing controller for the same scroller. Test modal boundaries, touch momentum and horizontal rails.
- [Phase math](templates/phase-math.ts) maps progress to reversible stages. [Motion tokens](templates/motion-tokens.ts) hold the example's design choices.

Keep the static page readable before hydration and with reduced motion. Test focus, deep links and the shortest supported viewport. For moving content, test stop, reversal and a jump past the trigger. Report the relevant observation, what changed and what remains unverified. Scale the explanation to the task.
