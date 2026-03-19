# BlowUp

> Online image editor and resizer that tiles any image across multiple printed pages with cut markers, exported as a PDF.

## Tech Stack

- **Framework:** React 19 + Vite 7 (no Next.js, no SSR, no backend)
- **Styling:** Tailwind CSS 4 (utility-only, no component library)
- **PDF:** jsPDF 4
- **Icons:** lucide-react
- **Language:** JSX (not TypeScript)

## Project Structure

```
src/
  App.jsx                   Main layout + state
  components/
    ImageUpload.jsx          Drag-and-drop upload zone
    FilterPanel.jsx          Filter selector + sliders
    SizePanel.jsx            Target size + paper format + overlap
    TilePreview.jsx          Visual grid preview of tile layout
  processing/
    imageProcessing.js       getImageCanvas() — loads image to canvas
    filters.js               applyFilter() + cloneCanvas()
    vectorTrace.js           Marching squares pipeline (from StencilForge)
  export/
    pdfExport.js             generateTiledPDF() + PAPER_SIZES + calcTileInfo()
```

## Key Conventions

- **No backend, no auth, no database** — pure client-side
- **Canvas pipeline:** upload → cloneCanvas → applyFilter → display / export
- **Preview vs. export:** preview uses 1200px capped canvas; export runs getImageCanvas() at full resolution
- **Unit handling:** UI values are in cm or inches; always convert to mm before passing to PDF functions
  - `targetToMM`: cm × 10, in × 25.4
  - `overlapToMM`: cm = identity (overlap input is already mm when unit=cm), in × 25.4
- **Vector export:** contours traced at full res, passed as native PDF vector paths — NOT rasterized
- **Paper sizes:** exported from `pdfExport.js` as `PAPER_SIZES`; SizePanel imports from there
- **Tile count:** computed by `calcTileInfo()` — also imported from `pdfExport.js`

## Filter Architecture

| Filter | Canvas method | PDF method |
|--------|--------------|------------|
| none | passthrough | JPEG raster |
| grayscale | pixel luminance | JPEG raster |
| bw | threshold | PNG raster |
| contrast | per-channel factor | JPEG raster |
| brightness | per-channel offset | JPEG raster |
| sepia | weighted RGB matrix | JPEG raster |
| vector | marching squares → fill/stroke | Native PDF vector paths |

## Build Commands

```bash
npm run dev      # Vite dev server
npm run build    # Production build (~600KB)
npm run preview  # Preview production build
```

## Feature Tracking

@features/INDEX.md

## Product Context

@docs/PRD.md
