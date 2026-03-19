# BlowUp — Development Log

## Project Overview
**BlowUp** is an online image editor and resizer that lets users upload any image, apply filters, set a target physical size, choose paper format, configure overlap, and export as a tiled multi-page PDF with hairline cut markers.

**Tech stack:** React 19 + Vite 7 + Tailwind CSS 4 + jsPDF + lucide-react
**Predecessor:** StencilForge (image processing functions cherry-picked)
**Design:** Bright white, clean, minimal. Blue accent color. System sans-serif.

---

## Chat 001 — 2026-02-21 — Project Setup & Full Implementation

### Phase 1: Project Scaffold
- Created Vite + React project (`npm create vite@latest blowup -- --template react`)
- Installed dependencies: `tailwindcss @tailwindcss/vite lucide-react jspdf`
- Configured Tailwind via `@tailwindcss/vite` plugin in `vite.config.js`
- Cleaned up boilerplate (removed App.css, logo assets)
- Set up `index.css` with `@import "tailwindcss"`
- Updated `index.html` with proper title

### Phase 2: Image Upload & Preview
- Created `src/components/ImageUpload.jsx` — drag-and-drop zone + file picker
- Accepts JPG, PNG, GIF, WebP
- Shows visual feedback on drag-over (blue highlight)
- Image preview renders on an HTML canvas after upload

### Phase 3: Filter Engine & Controls
- Created `src/processing/filters.js` — canvas-based pixel manipulation:
  - **Grayscale** — luminance formula (0.299R + 0.587G + 0.114B)
  - **Black & White** — threshold-based (cherry-picked from StencilForge's `generateMaskBW`)
  - **Contrast** — per-channel contrast adjustment with configurable amount
  - **Brightness** — per-channel offset with configurable amount
  - **Invert** — 255 - channel
  - **Sepia** — weighted RGB matrix
- Created `src/components/FilterPanel.jsx` — filter selector buttons + sliders for threshold/amount
- Live preview updates on filter change

### Phase 4: Resize & Tile Configuration
- Created `src/components/SizePanel.jsx`:
  - Target width × height with cm/inches toggle
  - Paper format selector: A5, A4, A3, A2, A1, A0, Letter, Legal, Tabloid
  - Portrait/Landscape orientation
  - Configurable overlap (default 10mm)
  - Lock aspect ratio checkbox
  - Live tile count display
- Created `src/components/TilePreview.jsx` — visual grid showing page layout with R1C1 labels

### Phase 5: PDF Export with Hairline Markers
- Created `src/export/pdfExport.js` using jsPDF:
  - Cover page with image thumbnail, dimensions, page count, assembly diagram
  - Tile grid calculation with overlap handling
  - Per-tile: extracted image region, placed on page with margins
  - **Hairline cut markers**: 0.09mm gray lines at trim boundaries
  - **Registration crosshairs**: small + marks at corners for alignment
  - **Overlap zones**: dashed lines indicating glue areas
  - **Page labels**: R1C1, R1C2, etc.
- Paper sizes cherry-picked from StencilForge, extended with US sizes (Letter, Legal, Tabloid)

### Phase 6: UI Assembly
- Created `src/App.jsx` — main layout:
  - Upload screen with centered drop zone (no image loaded)
  - Editor screen: left sidebar (filters + size + tile preview) + main canvas area
  - Header with BlowUp branding, Clear and Export PDF buttons
  - Bright white design (`bg-white`, `text-gray-900`, `blue-600` accent)

### Cherry-Pick Map (StencilForge → BlowUp)
| Function | Adapted? |
|---|---|
| `getImageCanvas()` | Yes — removed 800px cap, added optional maxDim param |
| `generateMaskBW()` logic | Yes — integrated into `filters.js` as B&W filter |
| `PAPER_SIZES` | Yes — added Letter, Legal, Tabloid |

**Not cherry-picked:** Three.js, contour tracing, marching squares, SVG/STL export, path editing, island detection, bridge generation.

### Build
- `npx vite build` — successful, ~600KB main chunk (jsPDF + html2canvas)

### File Structure
```
blowup/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   ├── components/
│   │   ├── ImageUpload.jsx
│   │   ├── FilterPanel.jsx
│   │   ├── SizePanel.jsx
│   │   └── TilePreview.jsx
│   ├── processing/
│   │   ├── imageProcessing.js
│   │   └── filters.js
│   └── export/
│       └── pdfExport.js
├── index.html
├── package.json
├── vite.config.js
└── LOG.md
```

---

## Chat 002 — 2026-02-21 — Vector Filter, Invert Toggle, Tile Image Preview

### Vector Filter
- Created `src/processing/vectorTrace.js` — full marching squares pipeline cherry-picked from StencilForge:
  - `generateMaskBW()` — B&W threshold to binary mask
  - `traceContours()` + `traceContoursWithPadding()` — marching squares contour extraction
  - `simplifyPath()` — Douglas-Peucker path simplification (epsilon=1.5)
  - `chaikinSmooth()` — Chaikin corner-cutting smoothing
  - `contourArea()` — shoelace formula for area filtering (min 20px²)
  - `MS_TABLE` — marching squares lookup table
- Exported `vectorTrace(canvas, threshold, smoothing)` — single entry point
- Added `case 'vector'` to `applyFilter()` in `filters.js`:
  - Runs vector trace on canvas, clears to white, draws contours as filled black shapes
  - Params: `{ threshold: 128, smoothing: 2 }`
- Added Vector button to FilterPanel with threshold + smoothing sliders

### Invert Toggle
- Replaced standalone "Invert" filter with a universal invert checkbox
- Added post-filter invert logic to `applyFilter()` — runs after any filter's switch/case
- Checkbox appears in FilterPanel when any filter except "Original" is active
- Works with all filters: Grayscale+Invert, Sepia+Invert, Vector+Invert, etc.

### Tile Layout Image Preview
- Enhanced `TilePreview.jsx` to accept `previewCanvas` prop
- Each tile cell now shows the actual image slice (correct crop from filtered canvas)
- Uses per-tile `<canvas>` elements drawn via `drawImage()` with source region math
- Overlap zones shown as semi-transparent blue strips on tile edges
- R1C1 labels overlaid with drop shadow for readability on any image
- Updated `App.jsx` to pass `canvasRef.current` to TilePreview

### Files Changed
| File | Change |
|---|---|
| `src/processing/vectorTrace.js` | **NEW** — marching squares + contour tracing |
| `src/processing/filters.js` | Added vector case, post-filter invert, removed standalone invert |
| `src/components/FilterPanel.jsx` | Added Vector filter, invert checkbox, smoothing slider |
| `src/components/TilePreview.jsx` | Image slices in tiles, overlap zones |
| `src/App.jsx` | Pass canvas to TilePreview |

### Build
- `npx vite build` — successful, ~606KB main chunk (+5KB from vector trace code)

---

## Chat 003 — 2026-02-21 — Bug Fixes & UI Improvements

### Vector PDF Export — Crisp Output
- PDF tile export now uses PNG format for vector and B&W filters instead of JPEG
- JPEG compression was causing artifacts on crisp black/white contours
- `generateTiledPDF` accepts `useVector` flag; App passes `true` when filter is `vector` or `bw`
- Cover page thumbnail also uses PNG when vector mode active

### Tile Layout Preview — Fixed
- Preview wasn't updating because `canvasRef.current` is the same object reference — React useEffect never re-triggered
- Added `previewVersion` counter state that increments after each preview draw
- TilePreview now receives `previewVersion` prop as useEffect dependency
- Tiles now correctly show filtered image slices and update on filter/setting changes

### Unit Conversion — Fixed
- **Bug**: `toMM()` in SizePanel and TilePreview treated cm values as mm (identity function)
- **Bug**: App.jsx export applied `×10` to overlap too, but overlap is already in mm
- **Fix**: Split into `targetToMM()` (cm×10, in×25.4) and `overlapToMM()` (cm identity, in×25.4)
- Applied consistently across SizePanel, TilePreview, and App.jsx export
- Page count calculation now correct (100cm = 1000mm, not 100mm)

### Preview Area — Bigger
- Increased `min-h` from 400px to 500px
- Increased `max-h` from 70vh to 85vh

### Files Changed
| File | Change |
|---|---|
| `src/export/pdfExport.js` | PNG export for vector/B&W, `useVector` param |
| `src/App.jsx` | `previewVersion` state, split unit conversion, bigger preview |
| `src/components/SizePanel.jsx` | `targetToMM()` + `overlapToMM()` replacing broken `toMM()` |
| `src/components/TilePreview.jsx` | `previewVersion` dep, fixed unit conversion |

---

## Chat 004 — 2026-02-21 — True Vector PDF Export

### Native Vector Paths in PDF
- Vector filter now exports contours as **native PDF vector paths** instead of rasterized PNG
- Contours are drawn using jsPDF's `path()` method with absolute coordinates and `'F'` (fill) style
- Each contour polyline is mapped from pixel coordinates → mm coordinates per tile page
- Result: edges are **mathematically crisp** at any zoom level or print resolution — true vector output
- Pixel coordinates transformed: `px * (targetW_mm / imgW) - tileOrigin + MARGIN`
- Clipping via `saveGraphicsState()` → `rect(null)` → `clip()` → draw → `restoreGraphicsState()`
- Background fill (white/black) respects invert toggle
- Non-vector filters (grayscale, sepia, etc.) still use raster export (JPEG/PNG)

### Implementation
- `drawVectorTile()` function added to `pdfExport.js` — handles coordinate mapping, clipping, and path drawing
- `App.jsx` runs `vectorTrace()` on full-res image at export time and passes contours + dimensions to `generateTiledPDF()`
- New params: `contours`, `contourW`, `contourH`, `invert`
- When contours are present, tile generation skips canvas rasterization entirely

### Files Changed
| File | Change |
|---|---|
| `src/export/pdfExport.js` | `drawVectorTile()`, native PDF path rendering with clipping |
| `src/App.jsx` | Import `vectorTrace`, generate contours at export, pass to PDF |

---

## Chat 005 — 2026-02-21 — Vector Mode Toggle (Filled / Outline)

### Vector Mode Toggle
- Added **Filled** / **Outline** toggle buttons to FilterPanel when Vector filter is active
- **Filled** mode: contours drawn as solid black areas (white background) — matches canvas preview
- **Outline** mode: contours drawn as thin stroked paths — clean contour lines only

### Canvas Preview (filters.js)
- `case 'vector'` now reads `params.vectorMode` (`'filled'` or `'outline'`)
- Filled: `ctx.fill()` — solid black shapes (unchanged behavior)
- Outline: `ctx.stroke()` with `lineWidth=1.5` — contour lines only

### PDF Export Fix — Filled Areas
- **Bug**: `doc.path(pathOps, 'F')` was producing hairline outlines instead of filled shapes
- **Root cause**: Each contour drawn as separate `path()` call; fill color lost after `clip()`; individual fills not combining correctly
- **Fix**: All contours combined into one compound path with `'f*'` (even-odd fill rule)
  - Single `doc.path(allOps, 'f*')` call with all subpaths for proper area fills with holes
  - `doc.setFillColor()` called after `clip()` to ensure color is set in current graphics state
- Outline mode uses `doc.path(pathOps, 'S')` with `lineWidth=0.3mm`

### Files Changed
| File | Change |
|---|---|
| `src/components/FilterPanel.jsx` | Filled/Outline toggle buttons, default vectorMode param |
| `src/processing/filters.js` | Outline mode with ctx.stroke(), vectorMode param |
| `src/export/pdfExport.js` | Compound path with `'f*'` fill, outline mode with `'S'`, vectorMode param |
| `src/App.jsx` | Pass `vectorMode` to `generateTiledPDF` |

---

## Chat 006 — 2026-03-13 — Spec Setup & BLOWUP-5 Vector Mode Toggle

### Spec Structure (AI Coding Starter Kit methodology)
- Created `CLAUDE.md` — project context auto-loaded each session
- Created `docs/PRD.md` — product vision, target users, roadmap
- Created `features/INDEX.md` — status tracker for all features
- Created `features/BLOWUP-1` through `BLOWUP-4` — retrospective specs
- Created `features/BLOWUP-5-vector-mode-toggle.md` — full build spec
- Created `.claude/rules/general.md` — BlowUp-specific coding rules

### BLOWUP-5: Vector Mode Toggle
- **Bug fixed**: canvas preview always filled; PDF export always stroked — inconsistent, neither configurable
- Added Filled / Outline toggle buttons to FilterPanel (shown when Vector filter active)
- Default mode is `filled` when Vector filter activated
- `filters.js` vector case now reads `params.vectorMode`:
  - Filled: `ctx.fill()` — solid black shapes (unchanged visually from before)
  - Outline: `ctx.stroke()` with `lineWidth=1.5`
- `pdfExport.js` `drawVectorTile()` now accepts `vectorMode`:
  - Filled: all contours combined into compound path, drawn with `'f*'` (even-odd fill rule)
  - Outline: each contour stroked with `doc.path(ops).stroke()`, `lineWidth=0.3mm`
- `App.jsx` passes `vectorMode: filterParams.vectorMode ?? 'filled'` to `generateTiledPDF()`

### Files Changed
| File | Change |
|---|---|
| `src/components/FilterPanel.jsx` | Filled/Outline toggle buttons; `vectorMode: 'filled'` default param |
| `src/processing/filters.js` | Vector case branches on `params.vectorMode` |
| `src/export/pdfExport.js` | `drawVectorTile()` handles filled (compound `f*`) and outline (stroke) |
| `src/App.jsx` | Passes `vectorMode` to `generateTiledPDF` |
| `CLAUDE.md` | New — project context |
| `docs/PRD.md` | New — product vision |
| `features/INDEX.md` | New — feature tracker |
| `features/BLOWUP-1` through `BLOWUP-5` | New — feature specs |
| `.claude/rules/general.md` | New — coding rules |

### Build
- `npx vite build` — successful, ~608KB main chunk
