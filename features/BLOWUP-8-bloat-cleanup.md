# BLOWUP-8 — Bloat cleanup: dead code, duplicated geometry, wasted allocation

**Status:** In Review
**Date:** 2026-10-03
**Type:** refactor (no user-facing behaviour change)
**Source:** `03_Management/code-bloat-audit-2026-10-03.md` — ponytail audit pilot

## Why

An over-engineering audit of the whole repository (13 findings, ~115 removable lines) was
split into two groups. **Group A** — this feature — is the subset that is dead code,
duplication, or a defect, with no effect on rendered output. Group B changes how filters
render and is held back until a visual before/after exists.

## Scope — what changed

### 1. `getImageCanvas()` returns the canvas, not a 5-key object

`src/processing/imageProcessing.js`

It returned `{ canvas, ctx, imageData, w, h }`. All three call sites read **`canvas` only**.
The `imageData` field meant a full `getImageData()` on every call: at print resolution
(6000×4000) that is a ~96 MB `Uint8ClampedArray` allocated and immediately discarded,
**three times per export**.

This is the most likely cause of the failure path at `App.jsx` — *"Export failed. The image
may be too large."*

### 2. `ImageUpload` reuses `loadImage()` instead of repeating it

`src/components/ImageUpload.jsx`, `src/processing/imageProcessing.js`

`loadImage()` was exported and never imported. `ImageUpload.handleFile()` contained a
near-copy of it **with the error handling removed** — no `img.onerror`, no
`reader.onerror`. A corrupt or unreadable file failed silently with no feedback.

Now `handleFile()` awaits `loadImage()` and renders an error message with `role="alert"`.
This removes the duplicate and closes the silent-failure path.

### 3. `generateTiledPDF()` uses `calcTileInfo()`

`src/export/pdfExport.js`

`generateTiledPDF()` re-derived the same eight values `calcTileInfo()` already returns:
`pw`, `ph`, `printW`, `printH`, `tileW`, `tileH`, `cols`, `rows`. Two copies of one
calculation that can drift apart, so the preview grid and the exported PDF could disagree.

`.claude/rules/general.md` already requires this: *"`PAPER_SIZES` and `calcTileInfo()` are
exported from `pdfExport.js` — import from there, do not duplicate."*

### 4. Shared `FILTER_DEFAULTS`

`src/processing/filters.js`, `src/App.jsx`

`threshold: 128`, `smoothing: 2`, `vectorMode: 'filled'` and `invert: false` were written
as literals in both files. Changing one would silently diverge preview from export. Now one
exported constant. Per-filter `amount` defaults (contrast 50, brightness 30) stay inline —
they are not duplicated.

### 5. Two small cleanups

- `LEGAL_PAGES` was an object literal rebuilt on every render. Moved to module scope,
  beside `THEMES`.
- `orientation === 'landscape' ? 'landscape' : 'portrait'` — a no-op ternary on a value
  that is already that string, in two places. Removed.

## Out of scope — held for Group B

These change rendered output and must not ship without a visual before/after of all six
filters plus a page-by-page PDF comparison. `blowup` has no test suite.

| Finding | Replacement | Lines |
|---|---|---|
| Five hand-written pixel loops (grayscale, contrast, brightness, sepia, invert) | Canvas `ctx.filter`. The b/w **threshold** has no native equivalent and must stay. | ~55 |
| `drawDashedLine()` walks a line segment by segment | jsPDF `doc.setLineDashPattern([3, 2], 0)` | ~17 |
| `loadImage()` uses `FileReader.readAsDataURL` | `createImageBitmap(file)` — a data URL holds the whole image as a base64 JS string | ~6 |
| `edgeMidpoint()` five-case `switch` of constants | A const lookup table | ~8 |
| `putImageData()` repeated in every filter branch | One call after the `switch` | ~5 |
| `lucide-react` for seven icons | Seven inline SVGs | −1 dep |

## Acceptance criteria

- [x] `npm run build` passes
- [x] `calcTileInfo()` output is byte-identical to the removed inline block —
      **1152 cases compared across all 9 paper sizes × 2 orientations × 4 widths ×
      4 heights × 4 overlaps, 0 mismatches**
- [x] No call site reads `ctx`, `imageData`, `w` or `h` from `getImageCanvas()` (grepped)
- [x] `loadImage()` has exactly one caller and is no longer dead
- [x] An unreadable file now shows a visible error instead of failing silently
- [ ] Manual check: upload an image, apply each of the 7 filters, export one PDF,
      confirm page count and cut markers match the preview grid
- [ ] Deploy and verify on blowup.subnodes.net — **this repo has a history of features
      marked Deployed that were never shipped (see INDEX.md QA note, 2026-09-18)**

## Known pre-existing issue, not fixed here

`npm run lint` reports one error: `'Icon' is defined but never used` at `src/App.jsx`.
`Icon` **is** used, in JSX. The eslint config lacks the rule that marks JSX-referenced
identifiers as used. It fails identically on the unmodified file, so it is a config gap
rather than a defect, and it is out of scope for this feature.
