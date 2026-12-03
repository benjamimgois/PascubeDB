## Context

The estimator was shipped inside the existing "Compare Your Hardware" card. A UI review found the feature is not hidden but mis-signposted:

- The `<h2>` "Compare Your Hardware" describes only the percentile mode and repeats the tab name "Leaderboard & Compare".
- The mode toggle at 0.72rem reads as a chart-view switch, and uses the exact component of the leaderboard grouping control 24px below.
- The card opens in `My run`, an empty state with four dashes and the copy "Select a run above" — no route to the estimator.
- "Filter table to my runs" stays visible and disabled in estimate mode, an irrelevant CTA.
- `.hw-mode-toggle { overflow: hidden }` clips the global focus outline.

The user's first instinct was to delete the heading and turn the pill labels into the title ("Compare your hardware" / "Estimate your hardware"). Review rejected that: it removes heading semantics, the long labels do not fit a 390px viewport, the control becomes a mutable title, and both labels duplicate the tab name. The chosen direction keeps a real heading but makes the mode choice prominent and gives the empty state an exit.

## Goals / Non-Goals

**Goals:**
- Make "Estimate score" discoverable on first load without scrolling or prior knowledge
- Preserve heading semantics and the section's accessible name
- Keep both modes one click apart, in both directions
- Remove dead CTAs from the header
- Keep the change additive: prediction pipeline, charts, and index untouched

**Non-Goals:**
- Redesigning the estimator form itself
- Introducing a tablist pattern (see Decision 4)
- Animating the mode change
- Changing default behavior for shared `?run=`, `?test=` or `?user=` links

## Decisions

### Decision 1: Static heading "Your hardware", not pills as title
Keep a visible `<h2>Your hardware</h2>` in sentence case. It is neutral enough to cover both comparison and estimation, and does not repeat the tab label. The `<section aria-label>` is updated to match so heading navigation and landmark naming agree.

Rejected: deleting the heading and using the mode buttons as the title. It breaks heading navigation, makes a control the document title, and forces long labels onto a 390px viewport.

Rejected: dynamic heading that changes with the active mode. It turns UI state into document structure and can confuse screen-reader heading navigation.

### Decision 2: Labels "My run" / "Estimate score"
The two modes are named by what the user gets, not by the mechanism:
- `My run` — keep the familiar, concrete wording for the percentile view.
- `Estimate score` — precise: the estimator predicts a score, not the hardware itself.

They are parallel (possessive noun vs verb+object), short enough to sit side by side at 390px, and do not duplicate the tab name. Icons: `user-round-search` for `My run`, `sparkles` for `Estimate score`. The estimate CTA drops its icon so `sparkles` appears once in the fold.

### Decision 3: Default to Estimate score, with URL exception
On load, the card opens in `Estimate score`. If the URL contains `run`, `test`, or `user`, it opens in `My run`, preserving the intent of shared links.

Reasoning: a visitor arriving from the homepage or a search has no run yet, and the estimator is the only mode they can act on. A visitor arriving through a shared run/user link has explicitly signaled interest in standing.

The mode is not persisted in a new URL parameter. Adding `?view=` would create another share-link dimension for a card that already reacts to three existing params, and the derived rule is predictable.

### Decision 4: Keep `role="group"` + `aria-pressed`, add `aria-controls`
A two-state switch is a group of pressed buttons, not a tab interface. A tablist would require `role="tab"`, `aria-selected`, roving tabindex, and Arrow/Home/End handling; implementing half of it is worse than not using it.

Each mode button gains `aria-controls` pointing at the panels it reveals, and the group's accessible name becomes "Hardware view". The `<h2>` remains the section heading.

### Decision 5: Subtitle explains the active mode
A single line under the heading changes with the mode:
- `My run`: "Find your run to see how it ranks across community submissions."
- `Estimate score`: "Pick a CPU and GPU to estimate a score from real community runs."

This is the only place that explains the estimator without the user activating anything, and it replaces height lost by removing the duplicated disclaimer. It collapses to two lines on mobile.

### Decision 6: Hand-off in the empty My run state
When no run is selected, the percentile strip ends with a full-width link: "No run yet? Estimate your score →". Activating it switches to `Estimate score` and focuses the CPU input. The link disappears once a run is selected, and it is never shown in estimate mode.

This is the main discovery mechanism for the no-run audience; the mode control alone asks users to infer that an estimator exists.

### Decision 7: Filter button belongs to My run
"Filter table to my runs" moves inside the `My run` panel, next to the run search, and is shown only when a run is selected. In estimate mode the header keeps only the title, subtitle, and mode control. This removes the disabled CTA from the estimator view and resolves its semantic collision with the leaderboard grouping control.

### Decision 8: Instant switch, no segmented thumb
The two buttons are adjacent pills inside a bordered group, as today, but larger: 40px minimum height, 0.8rem semibold, icon + label. No sliding thumb, no animated indicator, no panel cross-fade. State changes are instant.

The user explicitly rejected the segmented treatment. Without a thumb the control still reads as a two-option switch because of the shared border and active fill, while staying visually distinct from the leaderboard grouping chips.

### Decision 9: One disclaimer, with the result
The note above the form ("Based on all community runs. Variation from overclock, TDP, drivers and kernel is expected.") is removed. The scope line under the result keeps both facts in one place: "Using all community runs, independent of leaderboard filters. Variation from overclock, TDP, drivers and kernel is expected."

The requirement that the estimator states its full-dataset scope stays satisfied; it just lives next to the number it qualifies.

### Decision 10: Fix focus and form alignment while touching the block
- Remove `overflow: hidden` from the mode group and round the child buttons instead, so the global `:focus-visible` outline is not clipped.
- Move the RAM hint out of the form row (below the controls) so `align-items: end` lines up input, select, and button.
- After a user-initiated mode switch, move focus to the first control of the incoming panel (run search or CPU input). Initial page load does not steal focus.

## Risks / Trade-offs

- **Default change surprises existing users.** Someone accustomed to landing on `My run` now lands on the estimator. Mitigation: shared `?run=`/`?user=` links keep the old behavior, and the mode switch is one click.
- **More header text.** Title + subtitle + control + filter (conditional) can wrap at 800–1024px. Mitigation: subtitle is one line on desktop and two on mobile; filter moves out of the header entirely.
- **Estimate-first could confuse users looking for the leaderboard table.** The card is above the table and switching is instant; the tab is still "Leaderboard & Compare".
- **Icons on buttons add width at 390px.** Labels remain the primary signal; icons are `aria-hidden` and shrink with the buttons.
- **Empty-state link may be missed.** It is tertiary by design; the prominent `Estimate score` tab covers users who do scan the control.

## Migration Plan

Markup and CSS changes inside `hw-compare-card`; no data migration. Default-mode logic is resolved at init from `location.search`. Rollback is restoring the static title, the `My run` default, and the previous button labels; prediction logic is untouched.

## Open Questions

- Should the hand-off link also appear after the empty tiles on tablet where the summary grid is 2×2? Current plan: yes, full-width under the tiles.
- Should `?user=` alone open `My run` even though no specific run is selected? Current plan: yes, because the user asked for a person's runs.
