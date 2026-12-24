# Anonymized pilot answers

Each record contains the first response and its follow-up. The [pilot report](agent-pilot.md) contains the questions, scoring criteria and condition key. These are candidate answers for review. Check their advice before applying it.

## R1 · C

Skip wheel smoothing. It can delay the highlight. First record the scroller’s offset, sentence boundaries relative to the sticky reading line, and highlighted sentence before and after the tile appears, even while stationary. If boundaries shift, reserve the tile’s final dimensions and recompute thresholds after layout. If geometry stays stable and the correct sentence appears late, repeat the same scroll with a same-size placeholder. Compare missed frames and main-thread work. If both drop, try drawing the waveform ahead of time. Verify the same sentence lights up from either direction.

**Follow-up answer**

The skip survives without waveform drawing. Equal-size boxes can still shift layout on insertion. A persistent error weakens the dropped-frame explanation but doesn’t prove stale thresholds. At the failing offset, measure which sentence crosses the sticky reading line in viewport coordinates. Compare that with the cached boundaries, computed index and displayed highlight. Remeasure and recompute without scrolling. If that fixes it, check when layout invalidates the cache. If fresh bounds still yield the wrong index, inspect scroller coordinates and boundary comparisons. If the index is right, trace the highlight update.

## R2 · A

The visible band spans 80–400 px, centered at 240. Animate panel.scrollTop from its current value to clamp(rowTop + 20 − 240, 0, 840) over 220 ms with ease-out. Expect offsets 0, 380, 840 and row centers 20, 240, 380 px. The overlay hides the first row. For exact centering, add 220 px of leading space and 140 px of trailing space, then target offsets 0, 600, 1200. Verify all three centers land 240 px below the panel top. Cancel on manual scroll and jump instantly for reduced motion.

**Follow-up answer**

Add 140 px at the end. The last row needs scrollTop = 1200 + 20 − 240 = 980 px, which exceeds the old maximum of 840 by 140. Clamp targets to [0, 980]. The three offsets become 0, 380, 980 px. Only the last changes. Verify row centers at 20, 240, 240 px from the panel top. The first stays hidden behind the overlay because centering it would require −220 px of scroll. End space alone cannot center all three.

## R3 · B

Animate only the selected incident. Keep selection and keyboard focus tied to its ID. After sorting, slide that row from its previous screen position to its new slot over 180 ms. If another update arrives, redirect from the current position. For reduced motion or an offscreen destination, show a persistent cue such as “Moved from 4 to 19” with a Jump to incident button. Replay identical update bursts with and without animation. Compare time to locate the selected incident and wrong-row clicks.

**Follow-up answer**

Keep the history pane stationary and keyed to the incident ID. Before updating, record the first visible entry ID and its pixel offset. After layout, restore that offset without animation. If the paragraph being read changes, defer replacing it until the reader accepts the revision. Show a fixed “3 new entries” button and let readers opt into following live updates. With reduced motion, skip slides, pulses and smooth scrolling. Test by inserting entries above a reader halfway down the history and verifying the same line stays in place.

## R4 · A

The visible band spans 80–400 px, centered at 240. Desired panel scrollTop = rowTop + 20 − 240, giving −220, 380 and 980 px. Travel is 0–840 px (1240 − 400), so clamping gives 0, 380 and 840. The first row stays hidden and the last sits low.

Add 220 px of real top padding and 140 px bottom padding. Use panel.scrollTo({top: originalRowTop, behavior: reducedMotion ? "instant" : "smooth"}). Select all three by keyboard in both directions. After settling, verify offsets 0, 600, 1200 and row bounds 220–260 px inside the panel.

**Follow-up answer**

Add 140 px of bottom padding. The last row needs scrollTop 980, which exceeds the current maximum of 840 by 140. Travel becomes 0–980 px. The visible center stays at 240 px.

First: −220 still clamps to 0. Its entire 0–40 px span lies behind the overlay. Collapse the overlay on first selection to reveal it, or allow leading space for exact centering.
Middle: 380 still centers it.
Last: 980 now centers it.

Verify the middle and last rows each span 220–260 px after scrolling settles.

## R5 · C

Keep native scrolling. Smoothing could make the highlight lag behind the sentence. Pause near a sentence boundary and load the tile without touching the wheel. Log the actual scroller’s scrollTop, sticky start and end offsets, and active sentence before and after. Scroll anchoring can move the offset too. If bounds shift, reserve the tile’s final dimensions and remeasure after layout. If bounds stay stable and the calculated sentence is correct, repeat the same scroll with a same-sized placeholder. Compare missed frames and main-thread work during waveform drawing.

**Follow-up answer**

Waveform drawing isn’t necessary to reproduce the skip. A blank box inserted late can still shift layout. A persistent wrong sentence makes dropped frames alone unlikely. At the failing offset, compare the displayed index with one computed from fresh sentence thresholds and the actual scroller’s current offset in the same coordinate system. If refreshing cached thresholds fixes it, check when the box enters layout. If fresh thresholds predict the wrong sentence, inspect boundary math. If they predict the right one, trace missed updates or another writer overriding the highlight.

## R6 · B

Animate only the selected row when its rank changes. Track it by incident ID and slide it from its old position to its new one over 180 ms. Keep its highlight and keyboard focus. If updates overlap, retarget from its current position. If it moves offscreen, show a persistent “Jump to selected” link with its new rank. For reduced motion, update instantly and retain the highlight. Replay identical bursts with and without animation. Compare time to locate the selection and wrong-row clicks, including moves beyond the viewport.

**Follow-up answer**

Keep the history pane bound to the selected incident ID as the queue sorts. While staff read older entries, buffer incoming events behind a fixed '3 new events' button. Preserve the first visible paragraph by stable ID and its pixel offset across edits. Leave focus and text selection intact. Jump to the latest entry only on request, with a 'Back to reading position' action. For reduced motion, make both jumps instant and keep the count visible. Replay a burst mid-paragraph and verify the same line stays at the same height.

## R7 · B

Reorder instantly by default. Track selection by incident ID, keep the row highlighted, and show its current rank with a “Jump to selected” button if it moves offscreen. Animating every row creates crossing paths that can obscure the selected incident.

Replay the same updates with staff, comparing that baseline against animating only the selected row and its marker together. Skip motion during bursts and for reduced motion. Measure time to find the incident and wrong-row clicks. Keep motion only if staff find it faster without more mistakes.

**Follow-up answer**

Keep the selected incident open in a separate history pane keyed by ID. Anchor the visible paragraph by ID and preserve its offset in the pane when earlier entries change. While staff read, queue new entries behind a “Show new updates” button with a count. Let staff choose when to jump. Keep keyboard focus stable and use instant jumps for reduced motion.

Replay a burst halfway through a long entry. With motion enabled and disabled, ask staff to resume reading. Check for skipped or repeated lines and verify the update count.

## R8 · B

Keep selection and keyboard focus tied to the incident ID. Move other rows instantly and animate only the selected row from its old position to its new one over 180 ms. If updates overlap, stop the animation at the latest rank. Keep a visible rank change label such as '8 to 3' and offer 'Jump to selected' when it moves offscreen. Skip motion for reduced motion users. Replay identical bursts with and without animation and compare time to locate the incident and wrong-row clicks.

**Follow-up answer**

Keep the history panel open for the selected incident ID as the queue reorders. While staff read older entries, buffer incoming changes and show a fixed '3 new updates' button. When they apply updates, preserve the first visible entry's ID and pixel offset by compensating for any height changes above it. Keep keyboard focus in place. Offer a separate 'Jump to latest' action. With reduced motion, jump instantly and keep the count visible. Test by injecting updates mid-read and checking that the same line stays at the same screen position.

## R9 · B

Skip the full reshuffle. Crossing rows make one incident hard to track. Reorder immediately, key selection by incident ID, and keep the row highlighted. Show its current rank above the queue with a jump link if it moves offscreen. Test a variant that moves only the selected row, keeping its ID and highlight together. Replay identical update bursts and ask staff to locate the incident. Measure time and wrong clicks. Keep motion only if it improves one without worsening the other. Use instant updates for reduced motion.

**Follow-up answer**

Keep the incident history in a separate scrollable panel keyed by incident ID so queue changes cannot move it. Append new entries without scrolling. If earlier text changes, preserve the first visible entry and its pixel offset. Offer a persistent '3 new updates' button that jumps to the first unread entry on request. With reduced motion, keep the count and jump instantly. Test both settings by inserting updates above and below mid-read. Ask staff to resume at the next line and count skips and rereads.

## R10 · C

Hold scroll input still and force a delayed tile load. Compare scrollTop, sentence bounds, sticky highlight position and active index before and after insertion. Check for layout shifts, scroll anchoring adjustments and stale cached offsets. Repeat with a placeholder matching the final tile dimensions. If that stops the skip, reserve that space from first paint. For variable heights, use ResizeObserver to refresh sentence offsets before selecting the sentence crossing the sticky reading line. Wheel smoothing cannot correct a moving target and leaves keyboard and touch users affected.

**Follow-up answer**

The waveform content is unnecessary to reproduce the skip. A persistent wrong selection at rest argues against brief rendering lag. Inserting the box could still shift layout. At the failing offset, compare live sentence rectangles with the sticky reading line in viewport coordinates. Log the expected index alongside the selected index and cached boundaries. Force a fresh measurement and rerun selection without scrolling. If remeasurement fixes it, trace cache invalidation. Otherwise check for mixed document and scroller coordinates, a double-counted sticky inset, or a boundary comparison error.

## R11 · C

Keep native scrolling. Smoothing can delay the highlight. Reproduce the skip with a wheel and keyboard. Before and after the tile appears, log the actual scroller’s offset, sentence boundaries, sticky reading line and highlighted sentence. Does the highlight match the sentence crossing that line? Reserve the tile’s final dimensions and repeat. If that fixes a layout shift, keep the reservation and recompute cached boundaries after layout changes. If geometry stays stable and selections are correct, compare frame traces with waveform drawing enabled and disabled at identical dimensions. Look for long tasks or expensive paint.

**Follow-up answer**

Waveform drawing isn’t necessary for the skip. Equal-size boxes can still shift layout if inserted late. A persistent wrong selection makes dropped frames alone unlikely. It doesn’t prove stale measurements. Reach that offset from both directions and by direct jump. Compare the actual scroller’s offset, cached thresholds and selected index with fresh sentence rectangles at the sticky reading line, all in viewport coordinates. Recompute thresholds and selection without scrolling. If fresh bounds differ and the selection corrects, investigate invalidation after insertion. If bounds agree, check boundary comparisons and whether selection depends on scroll history.

## R12 · C

Hold off on wheel smoothing. Pause just before the skip and let the tile load. Log scrollTop, the sticky highlight line, sentence bounds and the active index before and after insertion. Check whether the tile shifts text, scroll anchoring adjusts scrollTop, or cached offsets disagree with live positions. Repeat with a placeholder that reserves the waveform’s final height. If that fixes it, keep the placeholder. Refresh offsets on layout changes with ResizeObserver and compare positions in the same coordinate system. Retest with touch and keyboard scrolling.

**Follow-up answer**

The waveform drawing is unnecessary to reproduce the skip. Equal-size boxes preserve any insertion shift. A persistent error at rest makes brief rendering lag unlikely. Leave the wheel alone. At the failing offset, compare the sticky marker’s viewport Y with each sentence’s live getBoundingClientRect() bounds. Log the expected index, cached offsets and selected index. Force a fresh measurement without scrolling. If that fixes it, check cache invalidation after insertion. If it persists, step one pixel across the boundary in both directions and check coordinate conversions and tie-breaking.

## R13 · A

The visible midpoint is (80+400)/2 = 240 px from the panel top. Desired scrollTop = rowTop+20-240, giving -220, 380 and 980 px. Clamping to 0-840 yields 0, 380 and 840. The overlay hides the first row and the last sits too low. Add real list padding of 220 px above and 140 px below. On selection, use panel.scrollTo at 0, 600 and 1200 px, smooth unless reduced motion requests instant. Test keyboard and pointer selections both ways. After settling, verify each row spans 220-260 px inside the panel and page scroll stays unchanged.

**Follow-up answer**

Add 140 px of bottom padding to the list. The last row needs scrollTop 980 px, exactly 140 beyond the current maximum of 840. The new range is 0-980 px. The first target still requires -220 px and clamps to 0, leaving the row hidden beneath the overlay. The middle stays centered at 380 px. The last now centers at 980 px. End space alone cannot expose the first row. Move the overlay outside the scrollport for visibility or allow leading space for exact centering.

## R14 · A

Animate panel scrollTop. The visible area spans y=80–400, so aim for y=240. Clamp rowTop + 20 − 240 to 0–840. The three targets are 0, 380 and 840 px, leaving the first row hidden and the last too low. For exact centering, add 220 px above the rows and 140 px below inside the list. Scroll to the original row tops (0, 600, 1200) smoothly or instantly for reduced motion. After settling, verify each selected row midpoint sits 240 px below the inner panel top.

**Follow-up answer**

Add 140 px of trailing space. The last row needs scrollTop = 1200 + 20 − 240 = 980 px, which exceeds the old maximum of 840 by 140. Clamp rowTop − 220 to 0–980. The targets become 0, 380 and 980 px. Check that the middle and last rows settle at y=240. The first row stays hidden under the overlay at y=0–40. Centering it would require scrolling to −220 px, which trailing space cannot provide.

## R15 · C

Check for a layout shift before adding wheel smoothing. Reproduce the skip with the waveform loading slowly. Log scrollTop, the sticky reading line, nearby sentence bounds, and the active index on frames around tile insertion. Compare live bounds with cached offsets. Repeat with a placeholder sized to the final waveform. If the skip disappears, reserve that space from first paint. If offsets go stale, use ResizeObserver on the tile to invalidate them and recompute the active sentence against the reading line before the next paint.

**Follow-up answer**

The waveform content is unnecessary to reproduce the skip. A blank box can still shift layout when inserted. A wrong highlight at rest argues against transient lag. At the failing offset, compare the sticky reading line with live sentence rectangles in viewport coordinates. Check which sentence spans the line, which index the lookup returns, and which element is highlighted. Force a fresh measurement without scrolling. If that fixes it, trace cache invalidation. Otherwise check for double-counted scroll offsets, boundary errors, or a mismatched sentence ID.

## R16 · A

The visible midpoint is (80 + 400)/2 = 240 px. Target panel.scrollTop = rowTop + 20 - 240. Desired offsets of -220, 380 and 980 clamp to 0, 380 and 840 px, leaving the first row hidden and the last too low. Add 220 px of real space above and 140 px below the list. Call panel.scrollTo with the original row tops (0, 600, 1200) as offsets, smooth normally and instant for reduced motion. Select all three in both directions. After settling, verify each center sits 240 px below the panel's inner top.

**Follow-up answer**

Add 140 px of bottom padding to the list. The last target needs 980 px of scroll, 140 beyond the current 840 px maximum. Row tops stay unchanged. The requested offsets remain -220, 380 and 980 px, so the panel settles at 0, 380 and 980 px. Check that the middle and last centers land at 240 px. The first center remains at 20 px, hidden under the overlay. No amount of trailing space fixes that. Collapse the overlay for the first selection if visibility is sufficient.

## R17 · A

Use panel coordinates. The visible midpoint is (80 + 400) / 2 = 240 px. Animate the panel's scrollTop from its current value to clamp(rowTop + 20 - 240, 0, 840) over 220 ms with ease-out. Jump instantly for reduced motion. Verify final offsets of 0, 380 and 840 px and row centers of 20, 240 and 380 px. The first row stays hidden. For true centering, add 220 px leading and 140 px trailing spacers, remeasure and verify offsets of 0, 600 and 1200 px.

**Follow-up answer**

Add 140 px of trailing space. The last row needs scrollTop = 1200 + 20 - 240 = 980 px, which exceeds the old maximum of 840 px by 140 px. Clamp targets to [0, 980]. The first stays at 0 px, hidden under the overlay because centering requires -220 px. The middle stays centered at 380 px of scroll. The last moves from 840 to 980 px of scroll. Verify row centers at 20, 240 and 240 px inside the panel.

## R18 · B

Reorder immediately and keep the selected incident highlighted by ID. Show its current rank and a jump link if it moves offscreen. Animating every row creates crossing paths that can obscure the incident. Test a version where only the selected row moves, carrying its label and highlight together. Skip movement during bursts and for reduced motion. Replay the same updates in both versions and ask staff to locate their incident. Keep the animation only if staff find it faster without more wrong selections.

**Follow-up answer**

Keep the incident history in a stationary pane keyed by incident ID, independent of queue order. While staff read older entries, buffer arrivals behind a keyboard-accessible 'Show new updates' button with a count. Preserve focus and the first visible line's screen position when inserting entries by measuring its offset before and after and adjusting scroll by the difference. With reduced motion, apply the same anchoring and jump instantly on request. Replay bursts in both modes and ask staff to resume reading. Count skipped or repeated lines.
