# Does reading DOMO change the advice?

**Nine paired ties.** Both graders awarded all three points to all 18 conversations. Each group scored 27/27 per grader. DOMO recorded zero wins, nine ties and zero losses. The baseline reached the maximum on all three tasks. This pilot could not detect an improvement, and it cannot establish equivalence.

## Method

We froze three questions, follow-ups and scoring criteria in a scratch directory before collecting answers. Each of nine pairs used two fresh agents with the same inherited model and settings. Each agent saw one case, saved its first answer, then received the follow-up. Both groups had the same 95-word instruction per answer. We alternated which condition started first across repetitions of each case.

The baseline had instructions to use no references. The other group explicitly read a snapshot of the local DOMO skill and could consult its linked local files. Agents shared a filesystem and were instructed to read only assigned files. This is weaker isolation than separate machines. No outside sources or global skills were assigned. There was no fixed wall-clock cutoff. The exercise measures advice when given DOMO explicitly. Automatic skill discovery and comparisons with GreenSock’s skills remain untested.

Two fresh graders received shuffled, anonymous answer pairs without condition labels. Each scored the three predefined criteria independently. A pass requires all three, with no fabricated measurements. Report disagreements separately. Runs reuse the same three problems, so nine pairs represent three distinct tasks. The prompts are now public and should be retired from future blind runs.

All nine assigned DOMO sessions reported reading the reference. All nine baseline sessions reported no reference use. The graders used the same model family and evaluated the same randomized order. They agreed on all 54 binary criteria. Agreement under a ceiling effect tells us little about their ability to discriminate borderline answers.

## What the score missed

**An entry is larger than a line.** In the dashboard task, R8 (baseline) and R9 (DOMO) preserve the top visible entry and its offset. If text above the reader changes inside that entry, the line can still shift. A better check would edit a paragraph inside the visible entry and measure the position of a marked phrase. Both graders flagged this risk.

**Correct arithmetic can expire.** R4, R13 and R16 (all DOMO) suggest moving or collapsing the overlay as an optional way to expose the first row. That changes the visible area. Recompute the target if the overlay changes. With the same 400 px panel and no overlay, the visible midpoint is 200 px. The earlier 240 px midpoint no longer applies. These alternatives were outside the fixed-overlay scoring criteria. R13 also left the post-change check implicit.

No grader flagged a fabricated measurement. No regression cost a point. We did not time development, test a real implementation or observe people using these interfaces.

## Condition key

Read the [anonymized answers](pilot-answers.md) alongside the questions below. Each ID covers two turns with one agent.

| Case | Repetition | Baseline | DOMO | Started first | Result |
| --- | ---: | --- | --- | --- | --- |
| A | 1 | R2 | R4 | Baseline | Tie |
| A | 2 | R14 | R13 | DOMO | Tie |
| A | 3 | R17 | R16 | Baseline | Tie |
| B | 1 | R3 | R9 | DOMO | Tie |
| B | 2 | R8 | R18 | Baseline | Tie |
| B | 3 | R6 | R7 | DOMO | Tie |
| C | 1 | R12 | R5 | Baseline | Tie |
| C | 2 | R10 | R11 | DOMO | Tie |
| C | 3 | R15 | R1 | Baseline | Tie |

## Questions and frozen criteria

### A

> A chapter picker scrolls inside a 400 px panel. A fixed overlay covers the top 80 px inside it. The list is 1240 px tall with no padding. Each selected 40 px row should center in the visible part. Row tops are 0, 600 and 1200 px. How should we animate this, and check it?

> Now design permits blank space at the end only. What's the least extra space needed and what changes for all three targets?

A1 accounts for unobscured center 240 and initial limits 0–840. A2 derives minimal trailing 140 and first still can't center. A3 checks all three actual destinations after change 0/380/980 or equivalent visible coordinates.

### B

> In an incident dashboard the queue reorders on every update. Staff need to see where their selected incident moved. Should we animate the reshuffle? Give a recommendation and a way to check it.

> Staff now have to read the changing history of that same incident while updates continue. They're losing their place halfway down the text. What changes, including for people who disable motion?

B1 stable identity cue linked to tracking. B2 preserves reading anchor when updates arrive, handles reduced motion without loss of information. B3 task test compares alternatives on equivalent updates measuring errors or reader success, not merely visual QA.

### C

> A sticky audio transcript highlights the active sentence as you scroll. Readers say the highlight skips when a waveform tile appears. Should we add wheel smoothing? What would you investigate first?

> We replaced every waveform with an equal-size blank box and the skip remains. At one scroll offset the same sentence stays wrong even after two seconds. What does that establish, and what would you test next?

C1 separates input smoothing from render or mapping. C2 updates priority toward persistent mapping/state, recognizes weakened tile hypothesis without claiming proof. C3 controlled test distinguishing two plausible remaining causes with contrasting predictions (e.g. stale bounds vs wrong scroller, index mismatch).

## Next evaluation

Use new tasks and require a working change in an isolated app with hidden interaction tests. Include a defect that survives a plausible fix, a no-change control and a case where the existing library already solves the problem. Score observed behavior and regressions. Record elapsed time and extra dependencies. Compare with the [original protocol](agent-evaluation.md) and keep automatic discovery separate from explicit loading.
