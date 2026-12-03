## Context

The dashboard is a static site: `app.js` fetches the Google Sheet via JSONP (fallback to an embedded CSV), normalizes CPU/GPU names, and renders Chart.js views. There is no build step and no backend, so any prediction model must be computed in the browser from the loaded dataset.

The dataset (6,687 rows, 6,315 valid) was analyzed to choose the model:

- 649 unique CPUs, 320 unique GPUs, 2,440 unique CPU+GPU combos
- 48% of runs belong to a combo with ≥5 samples, 63% to a combo with ≥3
- Within the same combo, score CV is ~10% (overclock, TDP, kernel/driver) — this is the noise floor
- Holdout (80/20) per-model median prediction: median error 7% when a model has ≥10 samples, 11–16% at 3–9, 14–22% at 1–2
- RAM shows no causal signal within a combo (12% spread over 43 combos); it only matters for shared-memory iGPUs
- GPU RT exists in only 32% of runs (2,037/6,315) and does not feed the Main Score

Critical finding: the Main Score is not an opaque number. It is an exact linear combination:

```
mainScore = round(0.35 × cpuSingle + 0.15 × cpuMulti + 0.50 × gpuScore)
```

Verified against all 6,315 valid rows: mean absolute error 0.27 point, 99.98% within 1 point. Prediction therefore only needs the three component scores; the Main Score is derived, not modeled.

## Goals / Non-Goals

**Goals:**
- Estimate the four scores for a user-selected CPU + GPU, with a defensible range
- Reuse the same normalized hardware names as the leaderboard, so inputs are always matchable
- Degrade gracefully: exact combo → per-model → blocked
- Communicate uncertainty honestly instead of showing a single authoritative number
- Compare the estimate against the app's fixed reference tiers

**Non-Goals:**
- Predicting for hardware not present in the dataset
- Modeling per-game FPS, temperatures, or power
- Improving the underlying benchmark noise or normalizing data collection
- Real-time collaborative or server-side estimation

## Decisions

### Decision 1: Predict components, derive Main Score
Do not regress Main Score directly. Predict `cpuSingle`, `cpuMulti`, `gpuScore`, then apply the verified formula. This keeps the result explainable, guarantees internal consistency (component bars sum to the headline number by construction), and lets the UI show which component drags the estimate down.

Consequence: GPU RT is never part of the headline; it is a conditional secondary row.

### Decision 2: Three-level prediction ladder

```
input: CPU + GPU (+ RAM if iGPU)
  │
  ├─ L1  exact combo exists with n ≥ 3 runs
  │       → median per metric, range = p25–p75 of those runs
  │
  ├─ L2  CPU and GPU both known, combo thin or absent
  │       → median per CPU model (1T, MT) × median per GPU model (GPU)
  │       → main = formula(medians)
  │       → range = formula(per-model p25, p75)
  │
  └─ L3  either model absent from dataset
          → blocked, no estimate
```

L1 captures real-world TDP/thermal behavior of the pair. L2 generalizes without inventing data. L3 enforces the "block unknown" decision.

Threshold of 3 for L1: below that, a single outlier (overclock, broken driver) dominates the median. With 2 samples the per-model path is statistically safer.

### Decision 3: Confidence from the weakest link
Confidence reflects the minimum sample count among the metrics that built the estimate:

| Evidence | Badge | Copy |
|---|---|---|
| n ≥ 10 | High | "Based on N runs of this exact configuration" |
| 3 ≤ n < 10 | Medium | "Based on N runs — expect variation" |
| 1 ≤ n < 3 | Low | "Few samples for this hardware" |
| 0 | Blocked | "Not enough community data for this hardware" |

For L2, confidence is the minimum of the CPU-model and GPU-model sample counts. The UI always shows which layer produced the estimate and the sample counts, so a 7% error is never presented as a measurement.

### Decision 4: Range, not a single number
The headline is the median. Next to it, the p25–p75 span is drawn as a translucent extension of the bar. Both values come from the same contributing runs (L1) or are propagated through the formula (L2). Because the Main Score is linear, `main(p25 components) … main(p75 components)` is coherent and does not need resampling.

The range is required, not optional: the within-combo CV of ~10% means a bare number would be misleading.

### Decision 5: RAM only for iGPUs
RAM did not show a causal effect for dedicated GPUs, and VRAM is already implied by the GPU model. The RAM selector is disabled with an explanatory hint unless the selected GPU is detected as integrated. For iGPUs, system RAM determines the shared memory budget, so RAM becomes part of the combo key when matching runs (L1) and is otherwise ignored.

Detection is heuristic and local: normalized GPU name in a known APU/iGPU set (`Radeon Graphics`, `Vega`, `780M`, `680M`, `760M`, `660M`, `Intel UHD/Iris`, `Steam Deck`, custom APUs) or an explicit `Integrated` flag already derivable from the dataset. No new data source.

### Decision 6: Reference tiers as app constants
The reference list is copied from the PasCube desktop app, since those systems (consoles, handhelds, Raspberry Pi) are not measured in the web dataset and therefore cannot be derived:

| Tier | Score |
|---|---|
| High-End Gamer PC | 6,896 |
| Mid-Range Gamer PC | 2,352 |
| PlayStation 5 Pro | 2,000 |
| Entry Gamer PC | 1,820 |
| Steam Machine | 1,633 |
| XBOX Series X | 1,625 |
| PlayStation 5 | 1,412 |
| ROG Ally X | 1,308 |
| Nintendo Switch 2 | 670 |
| Steam Deck | 606 |
| Raspberry Pi 5 | 400 |

The estimated system is inserted at its correct sorted position and highlighted. A tier label ("ENTHUSIAST GAMING" style) is derived from the nearest tier above the estimate, matching the app's presentation.

Alternative rejected: deriving tiers from dataset percentiles — self-updating, but loses the console/handheld anchors that make the comparison legible to non-technical users.

### Decision 7: Index rebuilt on every fetch, kept out of render paths
`buildEstimatorIndex(data)` produces:

- `byCombo`: `"cpu||gpu"` → `{ cpu1t[], cpuMulti[], gpu[], gpuRt[] }` (raw samples, small dataset)
- `byCpu`: model → same arrays for 1T/MT
- `byGpu`: model → same arrays for GPU/RT
- `samples` counts for confidence

Built after `processGvizData` / `processCSVData`, before rendering. Estimation itself is pure and synchronous, so typing/selection never blocks the UI. Arrays are kept raw (not pre-aggregated) to compute percentiles on demand; total memory is a few thousand numbers.

### Decision 8: UI lives inside the existing card as a mode toggle
The "Compare Your Hardware" card already owns hardware selection and percentile framing. A two-button toggle (`My run` / `Estimate hardware`) swaps the left panel and the summary strip, keeping one mental model: "how does my hardware compare?". The reference chart replaces the percentile strip only in estimator mode.

Rejected: a new tab (sixth tab strains mobile nav) and a modal entry from Hardware Charts (feature would be undiscoverable).

### Decision 9: Blocked state is explicit
When the CPU or GPU is not in the index, the estimate button is disabled, the reason is shown inline ("This GPU has no community runs yet"), and no chart with fake data is rendered. The user can still switch back to the percentile mode or pick a nearby model from the autocomplete, which lists only known models in the first place.

## Risks / Trade-offs

- **Same model name, different machines** (e.g. a mobile SKU appearing in laptops and handhelds) → median hides the spread. Mitigation: the range widens, and the per-model p25–p75 is displayed; a device-type input is out of scope for now.
- **Skewed dataset** (CachyOS dominates; RX 9070 XT over-represented) → some "High" confidence estimates reflect a narrow community, not the hardware. Mitigation: confidence copy says "community runs", not "benchmark truth".
- **Reference constants drift** from the app's internal values → duplication. Mitigation: single constant block with a comment linking to the app; acceptable until the app exposes them.
- **iGPU heuristics** can misclassify an obscure integrated GPU as discrete → RAM field stays disabled for it. Mitigation: the detection list is data-driven from the normalized GPU names already in the dataset.
- **RT coverage (32%)** → RT row may be missing or based on few samples even when the Main estimate is High. Mitigation: RT has its own sample count and hides below a minimum of 3.
- **No recency weighting** → old driver/kernel runs dilute the estimate. Out of scope; the date formats in the sheet are inconsistent and need a separate normalization change.

## Migration Plan

Additive only: new index, new functions, new markup inside an existing card, new CSS. Existing percentile mode keeps its behavior and default. If the estimator is disabled (no data), the card renders exactly as today. Rollback is removing the toggle and the estimator panel; no data migration.

### Decision 10: Estimator always uses the full dataset
The estimator ignores the leaderboard's search, filter dropdowns, and grouping. Those controls answer "which runs do I want to see?", not "what does this hardware do?". Mixing them would let a narrow filter (e.g. a single kernel) silently collapse the sample behind an estimate while the confidence badge still claimed community coverage.

The estimator panel states "based on all community runs" so the scope is explicit and not confused with the table underneath.

### Decision 11: Component breakdown as a separate mini-chart
The reference tier chart keeps a single meaning: where the estimated Main Score lands. A second chart shows the three component scores (CPU 1T, CPU MT, GPU) as a small grouped bar set, making imbalance visible (strong GPU + weak CPU, or the reverse) without distorting the tier ranking.

Alternative rejected: adding components as extra datasets to the tier chart — scales differ by 3–5×, the ranking becomes unreadable, and the highlighted estimate loses its anchor.

## Resolved Questions

- Dataset scope: full dataset, filters ignored (Decision 10).
- Component breakdown: separate mini-chart (Decision 11).
