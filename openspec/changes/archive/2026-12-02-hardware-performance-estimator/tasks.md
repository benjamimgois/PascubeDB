## 1. Markup — Estimator mode inside the Compare Your Hardware card

- [x] 1.1 Add a two-button mode toggle (`My run` / `Estimate hardware`) to `#hw-compare-card` in `index.html`
- [x] 1.2 Wrap the existing run search panel in a `data-mode-panel="run"` container, hidden when estimator mode is active
- [x] 1.3 Add an estimator panel with CPU and GPU comboboxes (label + input + dropdown list) and a RAM selector
- [x] 1.4 Add the result area: headline Main Score, range span, confidence badge, prediction-path note, sample counts
- [x] 1.5 Add component rows for CPU Single, CPU Multi, GPU Score, and a conditional GPU RT row
- [x] 1.6 Add a canvas for the reference tier bar chart plus an accessible text summary element
- [x] 1.7 Add a separate canvas for the component breakdown mini-chart
- [x] 1.8 Add the blocked-state message container and the `Estimate` action button

## 2. CSS — Toggle, form, results, chart

- [x] 2.1 Style the mode toggle to match existing `.chart-mode-btn` / pill patterns
- [x] 2.2 Style the estimator selects and dropdown lists reusing `.hw-autocomplete` / `.hw-dropdown-list`
- [x] 2.3 Style the result panel: headline number, p25–p75 range span, component rows, disabled RAM hint
- [x] 2.4 Add confidence badge variants (High / Medium / Low) using existing semantic colors
- [x] 2.5 Add the highlighted estimate bar style for the reference chart (distinct border + accent fill)
- [x] 2.6 Verify the estimator panel fits the existing card grid at the 1024px and 768px breakpoints

## 3. JS — Data index and model coverage

- [x] 3.1 Implement `buildEstimatorIndex(data)` producing `byCombo`, `byCpu`, `byGpu` sample arrays and counts
- [x] 3.2 Key combo entries by normalized `cpu + '||' + gpu`, reusing `normalizeCPU` / `normalizeGPU`
- [x] 3.3 Include `gpuRt` samples separately from the three main components
- [x] 3.4 Call `buildEstimatorIndex` from both `processGvizData` and `processCSVData` after normalization
- [x] 3.5 Invalidate and recompute any displayed estimate on dataset refresh
- [x] 3.6 Verify index construction does not regress first-paint time on the full 6k-row dataset

## 4. JS — Prediction pipeline

- [x] 4.1 Implement `estimateHardware(cpu, gpu, ram)` returning `{ path, components, range, confidence, samples, rt }`
- [x] 4.2 Implement L1: exact-combo medians and p25/p75 when the combo has at least 3 runs
- [x] 4.3 Implement L2: per-CPU medians for 1T/MT and per-GPU median for GPU score, combined through the formula
- [x] 4.4 Implement `deriveMainScore(components)` using `0.35/0.15/0.50` and integer rounding
- [x] 4.5 Implement L3 blocking when either model is absent from the index
- [x] 4.6 Implement confidence grading (High ≥10, Medium 3–9, Low 1–2) from the weakest sample set
- [x] 4.7 Implement the RT estimate only when at least 3 matching RT samples exist
- [x] 4.8 Return a range for both paths, propagating per-model p25/p75 through the formula for L2

## 5. JS — Integrated GPU and RAM handling

- [x] 5.1 Implement `isIntegratedGpu(gpuName)` using a list derived from dataset APU/iGPU names plus the vendor prefixes already seen
- [x] 5.2 Disable and annotate the RAM selector for dedicated GPUs; clear the value
- [x] 5.3 Include RAM in the matching key only when the GPU is integrated
- [x] 5.4 Verify Steam Deck / custom APU names classify as integrated after normalization

## 6. JS — Reference tier comparison chart

- [x] 6.1 Add the `REFERENCE_TIERS` constant with the eleven app tiers and scores
- [x] 6.2 Insert the estimate at its ranked position and render the range as part of its bar
- [x] 6.3 Implement `renderEstimatorComparisonChart` with horizontal bars, value labels, and the highlighted estimate
- [x] 6.4 Derive and display the tier label from the nearest reference tier above the estimate
- [x] 6.5 Destroy and recreate the chart on each new estimate; register it in `chartInstances`
- [x] 6.6 Render the accessible text summary of tiers plus estimate

## 7. UX — States and copy

- [x] 7.1 Implement the estimate action's disabled state until both CPU and GPU are selected
- [x] 7.2 Implement the blocked state copy identifying which component lacks data
- [x] 7.3 Show the prediction path label (exact configuration vs combined model data) and sample counts
- [x] 7.4 Show the uncertainty disclaimer (variation from overclock, TDP, drivers, kernel)
- [x] 7.5 Ensure switching modes clears or restores state predictably without losing the other mode's selection
- [x] 7.6 Render the component breakdown as its own chart (CPU 1T / CPU MT / GPU) separate from the tier chart
- [x] 7.7 Show the full-dataset scope note ("based on all community runs") regardless of active leaderboard filters

## 8. Accessibility

- [x] 8.1 Provide combobox roles, `aria-expanded`, and keyboard navigation for the CPU/GPU selectors
- [x] 8.2 Announce the estimate through a polite live region
- [x] 8.3 Move focus to the result panel after a successful estimate
- [x] 8.4 Ensure the reference chart has a text alternative and does not rely on color alone
- [x] 8.5 Verify the toggle exposes `aria-pressed` or an equivalent selected state

## 9. Validation

- [x] 9.1 Manually verify a well-sampled combo (e.g. Ryzen 7 9800X3D + RX 9070 XT) reports High confidence and a narrow range
- [x] 9.2 Manually verify an unseen pair of known models falls back to the per-model path with a wider range
- [x] 9.3 Manually verify a known iGPU config enables RAM and a dedicated GPU disables it
- [x] 9.4 Manually verify an unknown model blocks the estimate and renders no chart
- [x] 9.5 Manually verify the estimator works on the CSV fallback dataset
- [x] 9.6 Verify the Main Score shown equals the weighted component formula within rounding for several estimates
- [x] 9.7 Check mobile layout at 768px and below for overflow in the result panel and both charts
- [x] 9.8 Verify the estimate does not change when leaderboard filters are applied, and the scope note is visible
