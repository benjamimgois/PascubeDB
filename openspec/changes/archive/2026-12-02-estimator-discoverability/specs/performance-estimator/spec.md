# performance-estimator

## MODIFIED Requirements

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

## ADDED Requirements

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
