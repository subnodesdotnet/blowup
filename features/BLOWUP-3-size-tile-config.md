# BLOWUP-3 — Resize & Tile Configuration

**Status:** Deployed
**Files:** `src/components/SizePanel.jsx`, `src/components/TilePreview.jsx`

## Summary

User sets the target physical print size, chooses paper format and orientation, and configures tile overlap. Live tile count and a visual tile grid preview update on every change.

## Settings

| Setting | Default | Options |
|---------|---------|---------|
| Target width | 100 cm | Any positive number |
| Target height | auto (aspect-locked) | Any positive number |
| Unit | cm | cm, inches |
| Lock aspect ratio | on | checkbox |
| Paper format | A4 | A5, A4, A3, A2, A1, A0, Letter, Legal, Tabloid |
| Orientation | portrait | portrait, landscape |
| Overlap | 10 mm | Any non-negative number |

## Acceptance Criteria

- [x] Width/height inputs with unit toggle (cm / inches)
- [x] Switching units converts existing values correctly
- [x] Lock aspect ratio checkbox: changing width updates height and vice versa
- [x] Paper format selector shows size in mm
- [x] Portrait/Landscape toggle buttons
- [x] Overlap input (mm when unit=cm, inches when unit=in)
- [x] Live tile count: "N rows × M columns — X pages total"
- [x] TilePreview grid shows actual image slices per tile with overlap zones
- [x] TilePreview updates when filter or settings change

## Implementation Notes

- `calcTileInfo()` imported from `pdfExport.js` — shared logic between SizePanel and export
- Unit conversion: `targetToMM` (cm×10, in×25.4), `overlapToMM` (cm=identity since overlap input is in mm, in×25.4)
- `previewVersion` prop passed to TilePreview to force re-render on canvas content change (canvas ref is same object)
