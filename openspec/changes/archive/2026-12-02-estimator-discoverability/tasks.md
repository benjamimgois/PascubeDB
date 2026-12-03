## 1. Markup — Card header and mode control

- [x] 1.1 Change the card `<h2>` to sentence-case "Your hardware" and update the section `aria-label` to match
- [x] 1.2 Add a `#hw-mode-subtitle` line under the header and wire it to the active mode
- [x] 1.3 Rename the mode buttons to `My run` and `Estimate score`, add `user-round-search` and `sparkles` icons
- [x] 1.4 Add `aria-controls` on each mode button pointing at its panels and rename the group label to "Hardware view"
- [x] 1.5 Remove the `sparkles` icon from the estimate CTA
- [x] 1.6 Move `#my-hw-filter-btn` into the `My run` panel and keep it hidden unless a run is selected
- [x] 1.7 Add the "No run yet? Estimate your score" hand-off action to the `My run` empty state, full-width under the percentile tiles
- [x] 1.8 Remove the disclaimer note above the estimator form and merge its wording into the result scope line

## 2. CSS — Mode control, subtitle, hand-off, alignment

- [x] 2.1 Remove `overflow: hidden` from `.hw-mode-toggle`, round the child buttons, and restore a visible focus outline
- [x] 2.2 Increase mode buttons to 40px min-height, 0.8rem semibold, icon + label, instant active state (no thumb, no transition)
- [x] 2.3 Style `#hw-mode-subtitle` at 0.85rem secondary text, one line desktop and two lines mobile
- [x] 2.4 Style the empty-state hand-off link as a tertiary action and hide it when a run is selected
- [x] 2.5 Move the RAM hint below the form row so `align-items: end` aligns input, select, and CTA
- [x] 2.6 Check header wrapping at 1440, 800, and 390px with the subtitle and conditional filter button

## 3. JS — Default mode and copy

- [x] 3.1 Resolve the initial mode from `location.search`: `Estimate score` by default, `My run` when `run`, `test`, or `user` is present
- [x] 3.2 Apply the initial mode during `initEstimator()` before the first fetch completes
- [x] 3.3 Update the subtitle text on every mode change
- [x] 3.4 Keep shared-link behavior: `?run=` and `?user=` still populate and show `My run`
- [x] 3.5 Wire the hand-off action to `setEstimatorMode('estimate')` and focus the CPU input

## 4. JS — Filter placement and visibility

- [x] 4.1 Hide `#my-hw-filter-btn` whenever the active mode is `Estimate score`
- [x] 4.2 Hide the filter button until a run is selected, independent of `disabled`
- [x] 4.3 Update `renderMyHardwareSummary()` to toggle the hand-off and filter visibility alongside the run state

## 5. Accessibility

- [x] 5.1 Keep `role="group"` + `aria-pressed` on the mode buttons and verify `aria-controls` resolves to visible panels
- [x] 5.2 Move focus to the first control of the incoming panel after a user-initiated mode switch (run search or CPU input)
- [x] 5.3 Do not steal focus on initial page load
- [x] 5.4 Verify the mode control shows a visible focus ring in both states and is not clipped
- [x] 5.5 Confirm the heading remains the section's accessible name and `aria-label` matches its text

## 6. Validation

- [x] 6.1 Plain load opens `Estimate score` with the estimator visible above the leaderboard
- [x] 6.2 `?run=<id>` load opens `My run` with that run selected
- [x] 6.3 `?user=<name>` load opens `My run`
- [x] 6.4 Hand-off switches modes and focuses the CPU input; it disappears once a run is selected
- [x] 6.5 Filter button is absent in estimate mode and appears only with a selected run
- [x] 6.6 Subtitle text updates on every switch and does not overflow at 390px
- [x] 6.7 No duplicate disclaimer remains; result scope line contains both facts
- [x] 6.8 Keyboard: Tab reaches both mode buttons, Enter/Space switches, focus lands in the new panel
- [x] 6.9 No regression in estimator math, charts, confidence badges, or refresh behavior
