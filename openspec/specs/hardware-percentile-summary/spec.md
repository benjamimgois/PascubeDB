# hardware-percentile-summary Specification

## Purpose

Lets users select their CPU and/or GPU at the top of the primary Leaderboard tab to see their standing (`Top X%`) against the community across Main, CPU 1T, CPU MT, and GPU scores, and optionally filter the table to matching hardware.

## Requirements

### Requirement: Compare Your Hardware Selector Card
The primary Leaderboard tab SHALL display a card titled "Your hardware" with two modes, `My run` and `Estimate score`. `My run` SHALL keep the run search, the percentile standing, and the table filter action. `Estimate score` SHALL show the estimator defined by the `performance-estimator` capability.

#### Scenario: Selecting CPU and GPU models
- **WHEN** the user selects a run in the "Your hardware" card in `My run` mode
- **THEN** the card displays the community percentile standing (`Top X%`) and best recorded score vs. community median for `Main Score`, `CPU 1T`, `CPU MT`, and `GPU Score`

#### Scenario: Switching to hardware estimation
- **WHEN** the user chooses `Estimate score` in the card
- **THEN** the run-based percentile view is replaced by the estimator form and result panel

#### Scenario: Mode switch preserves leaderboard state
- **WHEN** the user switches modes in the card
- **THEN** the current leaderboard search, filters, grouping, and sort remain unchanged

#### Scenario: Filter action placement
- **WHEN** the card is in `Estimate score` mode or no run is selected
- **THEN** the "Filter table to my runs" action is not visible

### Requirement: One-Click Hardware Table Filter
The "Compare Your Hardware" card SHALL provide an action to filter the Leaderboard table to the selected CPU and/or GPU so users can compare OS, kernel, and driver variations on that hardware.

#### Scenario: Filtering table from hardware summary
- **WHEN** the user clicks "Filter table to my hardware" with a CPU or GPU selected
- **THEN** the Leaderboard table filters to matching runs and updates the result count
