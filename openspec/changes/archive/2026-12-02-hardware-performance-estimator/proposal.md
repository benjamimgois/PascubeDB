## Why

The dashboard can only tell users how their machine performs *after* they run the benchmark and submit a result. Visitors evaluating a purchase, a distro switch, or an upgrade have no way to ask "how would this CPU + GPU score on Linux?" before they own the hardware.

The dataset already supports this: with 6.3k valid runs and an exact score formula, a user-selected CPU + GPU can be mapped to an expected Main Score with a measured confidence level. This turns the site from a results archive into a hardware planning tool, matching the "Hardware Comparison" panel already present in the PasCube desktop app.

## What Changes

- Add a **hardware estimator** mode to the existing "Compare Your Hardware" card: toggle between `My run` (current percentile view) and `Estimate hardware` (new).
- Estimator inputs: searchable **CPU** and **GPU** selectors populated from normalized dataset models, plus **RAM** (only enabled when the selected GPU is integrated/shared-memory).
- Predict **Main Score, CPU Single, CPU MT and GPU Score**. Show **GPU RT** as a conditional extra row only when the dataset has RT samples for the matched hardware.
- Prediction is layered: exact combo medians when the CPU+GPU pair has ≥3 runs; otherwise per-model medians combined through the exact Main Score formula; unknown models are blocked.
- Show a **p25–p75 range band** and a confidence badge (High / Medium / Low) derived from sample counts.
- Render a horizontal bar comparison against the **fixed reference tiers from the PasCube app** (High-End Gamer PC, Mid-Range, PS5 Pro, Entry, Steam Machine, XBOX Series X, PS5, ROG Ally X, Switch 2, Steam Deck, Raspberry Pi 5), with the estimate highlighted in ranked position.
- Rebuild the aggregation index on every data refresh (live sheet or CSV fallback); no offline model, no build step.

## Capabilities

### New Capabilities
- `performance-estimator`: hardware input, layered score prediction, range + confidence reporting, iGPU RAM handling, and reference-tier comparison chart

### Modified Capabilities
- `hardware-percentile-summary`: the "Compare Your Hardware" card gains a second mode, so its requirement for the card's contents is extended (not replaced)

## Impact

- `index.html`: mode toggle markup inside `#hw-compare-card`, estimator form (CPU/GPU/RAM selectors), result panel, reference chart canvas
- `app.js`: aggregation index (`buildEstimatorIndex`), prediction pipeline, iGPU detection, reference tier constants, chart renderer, mode state
- `style.css`: toggle, estimator form, result panel, range band and confidence badge styles
- No new dependencies; uses existing Chart.js and Lucide CDNs
- Works on fallback CSV (the 21-column fallback already carries CPU/GPU/RAM and all four scores)

## Non-Goals

- No machine learning model trained offline; no persisted coefficients
- No new tab or navigation entry
- No prediction of temperatures, power draw, or FPS in specific games
- No guessing for hardware absent from the dataset (explicitly blocked)
- No change to leaderboard filtering, sorting, or run comparison
