# BLOWUP-4 — PDF Export with Cut Markers & Native Vector Paths

**Status:** Deployed
**Files:** `src/export/pdfExport.js`, `src/App.jsx`

## Summary

Exports a multi-page PDF. Page 1 is a cover/assembly guide. Each subsequent page is one image tile with hairline cut markers, registration crosshairs, overlap zone dashed lines, and a page label (R1C1 etc.).

For vector filter: contours are traced at full resolution and drawn as native PDF vector paths — resolution-independent, mathematically crisp.
For all other filters: tiles are rasterized from canvas. B&W and vector use PNG; others use JPEG at 92% quality.

## Acceptance Criteria

- [x] Cover page: image thumbnail, target size, paper format, overlap, page count, assembly grid diagram
- [x] One tile page per grid cell
- [x] Tiles correctly sample the right region of the image
- [x] Hairline cut markers (0.09mm gray lines) at all four corners of each page
- [x] Registration crosshairs (small + marks) at trim corners
- [x] Dashed overlap zone lines on shared edges (not on outermost edges)
- [x] Page label (R1C1 format) bottom-right of each tile
- [x] Vector filter: native PDF vector paths, not rasterized
- [x] B&W filter: PNG export (lossless) to preserve crisp edges
- [x] Exported filename: `{originalName}-blowup.pdf`

## Implementation Notes

- `generateTiledPDF(options)` is the main entry point
- For vector tiles: `drawVectorTile()` maps pixel contour coordinates to mm using `scaleX = targetW_mm / imgW`; clips to printable area; strokes contour paths
- `PAPER_SIZES` and `calcTileInfo()` are exported for use by SizePanel
- At export time, App.jsx runs `getImageCanvas(image)` at full resolution (no maxDim cap) before applying filter

## Known Issue (fixed in BLOWUP-5)

`drawVectorTile()` currently only strokes paths (outline mode). Canvas preview always fills. These two are inconsistent and neither is user-configurable. BLOWUP-5 adds the Filled/Outline toggle and makes both canvas and PDF consistent.
