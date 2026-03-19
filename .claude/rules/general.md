# General Project Rules — BlowUp

## Stack Constraints
- No backend, no auth, no database — pure client-side Vite + React JSX
- No TypeScript — all files are `.jsx` or `.js`
- No shadcn/ui — Tailwind CSS utility classes only
- No Next.js — this is Vite; no `app/` directory, no server components, no `use client`

## Feature Tracking
- All features tracked in `features/INDEX.md` — read it before starting work
- Feature specs in `features/BLOWUP-X-name.md`
- IDs are sequential: check INDEX.md for next available number

## Canvas Pipeline Rules
- Never mutate `originalCanvasRef` — always clone with `cloneCanvas()` before filtering
- `applyFilter()` mutates the canvas it receives — caller is responsible for cloning first
- Preview canvas uses `getImageCanvas(image, 1200)` (capped); export uses `getImageCanvas(image)` (full res)
- `previewVersion` state counter is the mechanism to trigger TilePreview re-renders — increment it after every preview draw

## Unit Conversion Rules
- All internal PDF calculations use **mm**
- Target size inputs (cm or in): convert with `targetToMM` (cm×10, in×25.4)
- Overlap input: convert with `overlapToMM` (cm=identity, overlap input is already mm; in×25.4)
- Never apply `×10` to overlap when unit is cm — it is already in mm

## PDF Export Rules
- `PAPER_SIZES` and `calcTileInfo()` are exported from `pdfExport.js` — import from there, do not duplicate
- Vector filter: pass contours + dimensions from App.jsx at export time; `drawVectorTile()` handles coordinate mapping
- B&W and vector filters use PNG export; all others use JPEG at 0.92 quality

## File Handling
- Always read a file before modifying it
- Verify import paths by reading the source file — do not guess
- Run `npx vite build` after changes to confirm no build errors

## Git Conventions
- Commit format: `feat(BLOWUP-X): description` or `fix(BLOWUP-X): description`
- One feature per commit where possible
