# BlowUp — Product Requirements Document

## Vision

BlowUp lets anyone print a large-format image on a standard home or office printer by automatically splitting it into tiled pages. Upload any image, optionally apply a filter, set your target physical size, configure paper format and overlap, and export a ready-to-print multi-page PDF with hairline cut markers, registration crosshairs, and an assembly guide.

No account. No upload to a server. Runs entirely in the browser.

## Target Users

- Artists and crafters who want to print large posters, patterns, or stencils on home printers
- Makers who need scaled reference images for woodworking, mural painting, or costumes
- Teachers preparing large classroom prints

## Core Features (Roadmap)

| Priority | ID | Feature | Status |
|----------|-----|---------|--------|
| P0 | BLOWUP-1 | Image upload & canvas preview | Deployed |
| P0 | BLOWUP-2 | Filter engine (6 filters + invert) | Deployed |
| P0 | BLOWUP-3 | Resize & tile configuration | Deployed |
| P0 | BLOWUP-4 | PDF export with cut markers + native vector paths | Deployed |
| P1 | BLOWUP-5 | Vector mode toggle (Filled / Outline) | Planned |

## Success Metrics

- User can upload an image and export a printable PDF in under 60 seconds
- PDF hairline markers are accurate enough to assemble without misalignment
- Vector export produces mathematically crisp output at any zoom level

## Constraints

- Frontend-only: no server, no file storage, no accounts
- Must work in Chrome and Safari on desktop
- jsPDF 4 is the PDF engine — no alternatives

## Non-Goals (v1)

- Mobile/touch support
- Multiple images per export
- Custom page margins
- Color profile management
- SVG or PNG export (PDF only)
