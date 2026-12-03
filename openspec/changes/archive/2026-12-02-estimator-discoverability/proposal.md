## Why

The estimator exists but is poorly signposted. The card opens in `My run`, which requires having submitted a benchmark, and that empty state offers no path forward. The mode control uses the same `.chart-mode-btn` recipe as the leaderboard grouping control 24px below, so it reads as a chart filter rather than a choice between two intents. The title only describes comparison, never estimation.

Most first-time visitors have no run. They are exactly the audience the estimator was built for, yet the current default hides it behind an inactive tab and four empty tiles.

## What Changes

- Retitle the card to **"Your hardware"** (sentence case, still a real `<h2>`), covering both modes without duplicating the "Leaderboard & Compare" tab name.
- Rename the modes to **"My run"** and **"Estimate score"**, with icons and parallel wording.
- Default to **Estimate score** on load, unless the URL carries `run`, `test`, or `user` (shared run/user links keep opening in `My run`).
- Add a per-mode **subtitle** that explains what the mode does.
- Add a **hand-off** in the empty `My run` state: "No run yet? Estimate your score →" switches modes in one click.
- Move **"Filter table to my runs"** into the `My run` panel and show it only when a run is selected; it disappears in estimate mode.
- Remove the duplicated disclaimer above the estimator form, keeping a single scope line with the result.
- Fix the mode control's clipped focus outline, tighten the form alignment, and add `aria-controls` for the mode panels.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `performance-estimator`: mode labels, default mode, subtitle, focus behavior, and mode control semantics
- `hardware-percentile-summary`: card title, default mode, empty-state hand-off, and filter button placement

## Impact

- `index.html`: card header, mode buttons, subtitle, hand-off link, filter button relocation, removal of the extra note
- `style.css`: mode control sizing/focus, subtitle, hand-off link, form alignment, minor spacing
- `app.js`: default-mode resolution from the URL, subtitle copy, hand-off wiring, filter button visibility, focus-on-switch
- No change to prediction logic, charts, data index, or reference tiers

## Non-Goals

- No new tab, modal, or navigation entry
- No segmented-control thumb or transition animation (decision: instant switch, separate pill buttons)
- No change to percentile computation or estimator math
- No new URL parameter for the active mode; it is derived from existing `run`/`test`/`user` params
- No analytics instrumentation
