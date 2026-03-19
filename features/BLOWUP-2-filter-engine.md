# BLOWUP-2 — Filter Engine

**Status:** Deployed
**Files:** `src/processing/filters.js`, `src/processing/vectorTrace.js`, `src/components/FilterPanel.jsx`

## Summary

User can apply one of 7 filters to the uploaded image. Filters are applied to a cloned canvas (original is preserved). A universal invert checkbox post-processes any filter result.

## Filters

| Key | Description | Params |
|-----|-------------|--------|
| none | Original, passthrough | — |
| grayscale | Luminance formula (0.299R + 0.587G + 0.114B) | — |
| bw | Threshold-based black & white | `threshold` (0–255, default 128) |
| contrast | Per-channel contrast adjustment | `amount` (−255–255, default 50) |
| brightness | Per-channel offset | `amount` (−255–255, default 30) |
| sepia | Weighted RGB matrix | — |
| vector | Marching squares contour trace → canvas render | `threshold` (0–255), `smoothing` (0–5) |

## Acceptance Criteria

- [x] Selecting a filter immediately updates canvas preview
- [x] Invert checkbox available for all filters except Original
- [x] Invert is applied post-filter on any result
- [x] Threshold slider shown for bw and vector
- [x] Smoothing slider shown for vector only
- [x] Amount slider shown for contrast and brightness
- [x] Reset button returns to Original

## Implementation Notes

- `applyFilter(canvas, filterType, params)` mutates the canvas in-place
- Vector filter: calls `vectorTrace(canvas, threshold, smoothing)` which returns contour arrays; canvas is cleared to white and contours are drawn as filled black shapes
- `cloneCanvas(source)` used in App.jsx before calling applyFilter so original is never modified
