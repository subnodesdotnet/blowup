# BLOWUP-1 — Image Upload & Canvas Preview

**Status:** Deployed
**File:** `src/components/ImageUpload.jsx`, `src/processing/imageProcessing.js`, `src/App.jsx`

## Summary

User uploads an image via drag-and-drop or file picker. The image is loaded onto an HTML canvas and displayed as the working preview. Image dimensions and filename are shown below the canvas.

## Acceptance Criteria

- [x] Accepts JPG, PNG, GIF, WebP
- [x] Drag-and-drop zone with blue highlight on drag-over
- [x] File picker fallback
- [x] Image renders on canvas after upload
- [x] Filename and pixel dimensions displayed below canvas
- [x] On load, target size defaults to 100cm wide with aspect-locked height
- [x] Clear button resets all state to upload screen

## Implementation Notes

- `getImageCanvas(image, maxDim?)` in `imageProcessing.js` draws the image to a new canvas; preview uses 1200px cap, export uses full res
- `originalCanvasRef` stores the un-filtered canvas; all filter operations clone it
- `previewVersion` counter forces TilePreview to re-render when canvas content changes (same object reference)
