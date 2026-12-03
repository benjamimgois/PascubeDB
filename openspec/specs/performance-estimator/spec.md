# performance-estimator Specification

## Purpose

Lets a visitor pick a CPU and GPU that they do not necessarily own and see an estimated PasCube Main Score, the underlying component scores, an uncertainty range, and a ranking against the PasCube desktop app's reference systems.

## Requirements

### Requirement: Estimator mode in the Compare Your Hardware card
The card titled "Your hardware" SHALL provide two modes: `My run` and `Estimate score`. The default SHALL be `Estimate score`, except when the URL contains `run`, `test`, or `user`, where `My run` SHALL be the default. Switching modes SHALL NOT reload the page or change leaderboard filters.

#### Scenario: Switching to estimator mode
- **WHEN** the user activates the `Estimate score` toggle
- **THEN** the run search panel is replaced by the CPU/GPU/RAM selectors and the percentile strip is replaced by the estimator result area

#### Scenario: Default on a plain page load
- **WHEN** the page loads without `run`, `test`, or `user` in the URL
- **THEN** the card opens in `Estimate score` mode

#### Scenario: Default from a shared link
- **WHEN** the page loads with `run`, `test`, or `user` in the URL
- **THEN** the card opens in `My run` mode

#### Scenario: Returning to run mode
- **WHEN** the user switches back to `My run`
- **THEN** the run-based percentile view is restored without losing the leaderboard state

### Requirement: Hardware input restricted to known models
The estimator SHALL offer searchable CPU and GPU selectors populated exclusively from normalized hardware models present in the current dataset. Free-text values that do not match a known model SHALL NOT be accepted. A RAM selector SHALL be present but SHALL be enabled only when the selected GPU is detected as integrated/shared-memory.

#### Scenario: Selecting known hardware
- **WHEN** the user types into the CPU or GPU selector
- **THEN** the dropdown lists only matching normalized models from the loaded dataset

#### Scenario: RAM disabled for discrete GPU
- **WHEN** the selected GPU is a dedicated GPU
- **THEN** the RAM selector is disabled and an inline hint explains that system RAM does not affect the estimate for dedicated GPUs

#### Scenario: RAM enabled for integrated GPU
- **WHEN** the selected GPU is an integrated/shared-memory GPU
- **THEN** the RAM selector is enabled and the chosen RAM participates in matching runs

### Requirement: Layered score prediction
The system SHALL estimate `cpuSingle`, `cpuMulti`, and `gpuScore` from the loaded dataset and SHALL derive `mainScore` as `0.35 × cpuSingle + 0.15 × cpuMulti + 0.50 × gpuScore`, rounded. Prediction SHALL use, in order: (1) the median of runs sharing the same normalized CPU and GPU when at least 3 such runs exist; (2) otherwise the median per CPU model for `cpuSingle`/`cpuMulti` and the median per GPU model for `gpuScore`; (3) otherwise no estimate.

#### Scenario: Exact configuration match
- **WHEN** the selected CPU+GPU pair has 3 or more runs in the dataset
- **THEN** the estimate uses the median of those runs for each component and reports the number of matching runs

#### Scenario: Exact configuration too thin
- **WHEN** the selected CPU+GPU pair has fewer than 3 runs but both models exist in the dataset
- **THEN** the estimate uses the per-model medians and states that it was derived from separate CPU and GPU data

#### Scenario: Main Score consistency
- **WHEN** an estimate is produced
- **THEN** the displayed Main Score equals the weighted component formula within rounding, and the component values shown to the user are the ones used to compute it

### Requirement: Uncertainty range
Every estimate SHALL be presented as a median with a p25–p75 range. For the exact-configuration path the range SHALL come from the matching runs' percentiles. For the per-model path the range SHALL be computed by applying the Main Score formula to the per-model p25 and p75 component values. A bare point value SHALL NOT be shown without its range.

#### Scenario: Range rendered
- **WHEN** an estimate is displayed
- **THEN** the headline score is accompanied by a visible range span derived from the contributing samples

#### Scenario: Range widens with weak evidence
- **WHEN** the per-model samples are dispersed
- **THEN** the displayed range is wider than for a well-sampled exact configuration

### Requirement: Confidence reporting
The system SHALL label each estimate with a confidence level based on the smallest sample count used to build it: `High` for 10 or more, `Medium` for 3 to 9, `Low` for 1 to 2. The UI SHALL state the prediction path (exact configuration or per-model) and the sample counts behind the estimate.

#### Scenario: High confidence
- **WHEN** the weakest contributing sample set has 10 or more runs
- **THEN** the estimate shows the High confidence badge and the sample count

#### Scenario: Low confidence
- **WHEN** the weakest contributing sample set has 1 or 2 runs
- **THEN** the estimate shows the Low confidence badge and a caution about limited data

### Requirement: Conditional ray tracing estimate
The estimator SHALL show a GPU RT estimate only when the matched hardware has at least 3 RT samples. RT SHALL NOT influence the Main Score estimate.

#### Scenario: RT data available
- **WHEN** the matched runs include 3 or more RT scores
- **THEN** an RT row with its own sample count is displayed alongside the four primary metrics

#### Scenario: RT data insufficient
- **WHEN** fewer than 3 RT scores are available for the matched hardware
- **THEN** the RT row is omitted entirely

### Requirement: Estimation scope independent of leaderboard filters
The estimator SHALL compute estimates from the complete loaded dataset and SHALL NOT apply the leaderboard's search text, filter dropdowns, or grouping. The estimator panel SHALL state that the estimate uses all community runs.

#### Scenario: Filters active while estimating
- **WHEN** the leaderboard has an active search or filter and the user produces an estimate
- **THEN** the estimate is unchanged compared to the same selection with no filters active, and the panel indicates the full-dataset scope

### Requirement: Component breakdown chart
The estimator SHALL render a second, separate chart showing the estimated `cpuSingle`, `cpuMulti`, and `gpuScore` as individual bars. The component breakdown SHALL NOT be merged into the reference tier chart.

#### Scenario: Breakdown rendered
- **WHEN** an estimate is produced
- **THEN** a component chart displays the three estimated scores alongside the reference tier chart

#### Scenario: Breakdown reflects the headline
- **WHEN** the component values are displayed
- **THEN** they equal the values used to derive the Main Score estimate

### Requirement: Reference tier catalog
The estimator SHALL compare against the fixed reference tiers defined by the PasCube desktop app: High-End Gamer PC (6,896), Mid-Range Gamer PC (2,352), PlayStation 5 Pro (2,000), Entry Gamer PC (1,820), Steam Machine (1,633), XBOX Series X (1,625), PlayStation 5 (1,412), ROG Ally X (1,308), Nintendo Switch 2 (670), Steam Deck (606) and Raspberry Pi 5 (400).

#### Scenario: Catalog is fixed
- **WHEN** the reference chart is rendered
- **THEN** it lists exactly the eleven app tiers with their fixed scores, independent of the loaded dataset

### Requirement: Reference tier comparison chart
The estimator SHALL render a horizontal bar chart of the reference tiers with the estimated Main Score inserted at its ranked position and visually highlighted. The estimate's bar SHALL include its range.

#### Scenario: Chart renders in ranked order
- **WHEN** an estimate is produced
- **THEN** the reference chart lists all tiers in descending score order with the estimate at its correct position and a distinct highlight style

#### Scenario: Estimate below the lowest tier
- **WHEN** the estimated Main Score is lower than Raspberry Pi 5
- **THEN** the estimate is rendered last with its range, below all reference tiers

### Requirement: Blocked state for unknown hardware
When the selected CPU or GPU is not present in the dataset, the system SHALL NOT produce an estimate. It SHALL disable the estimate action, explain which component lacks data, and SHALL NOT render a chart with placeholder values.

#### Scenario: Unknown GPU
- **WHEN** the selected GPU has no runs in the dataset
- **THEN** the estimate action is disabled and the message identifies the GPU as lacking community data

#### Scenario: No partial estimate
- **WHEN** one of the two components is unknown
- **THEN** no score, range, or reference chart is shown

### Requirement: Estimates follow data refreshes
The estimation index SHALL be rebuilt whenever the dataset is loaded or refreshed, including the CSV fallback path. The estimator SHALL use the current normalized hardware names and SHALL discard stale results when the dataset changes.

#### Scenario: Refresh while showing an estimate
- **WHEN** the dataset is refreshed and the estimator is open
- **THEN** the index is rebuilt and any displayed estimate is recomputed or cleared if its hardware no longer exists

#### Scenario: Fallback dataset
- **WHEN** the live sheet is unavailable and the embedded CSV is used
- **THEN** the estimator still produces estimates from the fallback data

### Requirement: Estimator accessibility
The mode control, selectors, estimate action, result values, and confidence state SHALL be keyboard operable and exposed to assistive technology. Result updates SHALL be announced through a polite live region. The reference chart SHALL have a text alternative listing the tiers and the estimate.

#### Scenario: Keyboard estimation
- **WHEN** the user selects CPU and GPU using the keyboard and activates the estimate action
- **THEN** the result panel receives focus or announces the updated estimate without requiring a mouse

#### Scenario: Focus after a mode change
- **WHEN** the user activates a mode button with keyboard or pointer
- **THEN** focus moves to the first control of the shown panel

#### Scenario: Chart alternative
- **WHEN** the reference chart is rendered
- **THEN** an accessible text summary of the estimate and tiers is available to screen readers

### Requirement: Run-mode hand-off to the estimator
When `My run` has no selected run, the card SHALL display an action that switches to `Estimate score`. The action SHALL be hidden once a run is selected and SHALL never appear in `Estimate score` mode.

#### Scenario: No run selected
- **WHEN** the card is in `My run` mode with no run selected
- **THEN** a "No run yet? Estimate your score" action is shown and switches to `Estimate score` when activated

#### Scenario: Run selected
- **WHEN** the card is in `My run` mode with a run selected
- **THEN** the hand-off action is hidden

### Requirement: Mode control presentation
The mode control SHALL present `My run` and `Estimate score` as two adjacent buttons, each with a label and an icon. Mode changes SHALL be instant, without a sliding thumb or transition animation. Each button SHALL reference the panels it reveals via `aria-controls`.

#### Scenario: Control rendering
- **WHEN** the card is displayed
- **THEN** both mode buttons are visible with their labels and icons, and the active mode is visually distinct

#### Scenario: Instant switch
- **WHEN** the user changes mode
- **THEN** the content changes immediately with no animated indicator

### Requirement: Mode-specific subtitle
The card SHALL display a subtitle that describes the active mode and changes when the mode changes.

#### Scenario: Subtitle follows the mode
- **WHEN** the active mode is `My run`
- **THEN** the subtitle explains finding a run and seeing its community standing

#### Scenario: Subtitle in estimate mode
- **WHEN** the active mode is `Estimate score`
- **THEN** the subtitle explains that a CPU and GPU selection produces an estimated score from community runs
