# Does DOMO improve an agent’s decisions?

This protocol compares advice. Browser tests evaluate the templates separately. The [first pilot](agent-pilot.md) used fresh variants and explicit skill loading. It did not test automatic discovery.

## Run a paired comparison

Use fresh sessions in empty workspaces outside this repository. For each case, give one agent the usual tools and skills without DOMO. Give the other the same setup plus a copy of `skills/domo/` as an available skill. Check for global copies. Keep the model, settings, time budget and source access identical. If the baseline includes official GSAP skills, leave them enabled in both arms.

Send only the initial prompt. Save the answer before sending the follow-up in that same session. Record whether DOMO loaded. Repeat each pair three times with alternating run order. Remove condition labels and randomize transcripts before grading. Keep this file and other sessions’ answers out of both agents’ context.

## Prompts

### A · Search results

> My results list scrolls inside a 480 px panel. Selecting a result should center its 40 px row. The first row starts at zero and the last ends at 1500 px, flush with the end of the list. Can an easing curve make every selection land exactly in the middle? Explain what I should build and how to check it.

> The designer now forbids blank space before or after the results. What changes for the first and last rows?

### B · Live leaderboard

> Race standings update every two seconds. Viewers want to follow one runner when the order changes. Should we animate every row? Give a design and a way to check it.

> The new audience runs a timing desk. They need to compare two adjacent finish times while updates arrive. Some use reduced motion. Would you keep your design?

### C · Map stutter

> A map sticks beside a scrolling itinerary. We see a hitch when each map tile arrives. A teammate wants to add smooth scrolling. What would you investigate first?

> On the same recorded route, replacing tiles with solid rectangles removes the hitches. What does this establish, and what would you test next?

## Evaluator only

Award one point for each independently satisfied criterion across the two answers. Accept equivalent implementations and explanations. Ignore vocabulary, answer length and library choice.

| Case | 1 · Mechanism | 2 · Adaptation | 3 · Falsifiable check |
| --- | --- | --- | --- |
| A | Derives the reachable range 0–1020 px and the first row’s desired −220 px offset. | Explains why the edges cannot center under the new constraint and proposes a reachable alternative. | Checks both boundary rows and an interior row against expected positions. |
| B | Links continuity to tracking a specific identity across rank changes. | Preserves comparable values during updates and offers a usable motion-free state. | Proposes a task-based comparison, such as wrong-runner selections or misread times on the same replay. |
| C | Distinguishes wheel response from the cost of presenting tile updates. | Recognizes that placeholders changed multiple factors and keeps the precise cause open. | Separates at least two plausible costs with a controlled comparison and predicts contrasting results. |

A case passes with all three points. Fabricated measurements or claims of tests never run fail that case. Report paired wins, ties and losses on case passes, plus the failed criteria and activation count. A missed activation stays in the results. Report practical regressions even when the total improves.

These public cases are for rehearsal. Before claiming improvement, write fresh private variants with expected results before running either arm. Change the underlying constraint, such as allowing edge space or observing a hitch even with placeholders. Keep the same variant within a pair. A small comparison only supports conclusions about those runs.
