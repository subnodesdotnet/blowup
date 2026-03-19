# BLOWUP-5 — Vector Mode Toggle (Filled / Outline)

**Status:** Planned
**Files to change:** `src/components/FilterPanel.jsx`, `src/processing/filters.js`, `src/export/pdfExport.js`, `src/App.jsx`

## Summary

When the Vector filter is active, the user can toggle between two rendering modes:

- **Filled** — contours drawn as solid black shapes on a white background (default)
- **Outline** — contours drawn as thin stroked lines only (no fill)

Both the canvas preview and the exported PDF must reflect the selected mode consistently.

## User Stories

- As a user, when I select the Vector filter, I see Filled and Outline toggle buttons
- As a user, switching to Outline mode updates the canvas preview immediately
- As a user, the exported PDF matches what I see in the canvas preview
- As a user, Filled is selected by default when I activate the Vector filter

## Acceptance Criteria

- [ ] FilterPanel shows a Filled | Outline toggle row when `filter === 'vector'`
- [ ] Default mode is `'filled'` when Vector filter is first activated
- [ ] Selecting a mode fires `onChange(filter, { ...params, vectorMode: 'filled' | 'outline' })`
- [ ] Canvas preview — **Filled mode:** `ctx.fill()` on each closed contour path
- [ ] Canvas preview — **Outline mode:** `ctx.stroke()` with `lineWidth = 1.5` on each contour path
- [ ] PDF export — **Filled mode:** all contours combined into one compound path, drawn with `'f*'` (even-odd fill rule); background white (or black if invert)
- [ ] PDF export — **Outline mode:** each contour stroked with `doc.path(ops).stroke()`, `lineWidth = 0.3mm`
- [ ] Invert toggle works correctly in both modes:
  - Filled + Invert: black background, white fill
  - Outline + Invert: black background, white stroke
- [ ] Active mode button is highlighted (blue-600 bg, white text); inactive is gray-100

## Implementation Plan

### 1. `FilterPanel.jsx`

Add a two-button toggle row after the smoothing slider, shown only when `filter === 'vector'`:

```jsx
{filter === 'vector' && (
  <div className="flex gap-1">
    {['filled', 'outline'].map((mode) => (
      <button
        key={mode}
        onClick={() => onChange(filter, { ...params, vectorMode: mode })}
        className={`flex-1 text-xs py-1 rounded-md transition-colors capitalize ${
          (params.vectorMode ?? 'filled') === mode
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        {mode.charAt(0).toUpperCase() + mode.slice(1)}
      </button>
    ))}
  </div>
)}
```

Also update the Vector button's default params to include `vectorMode: 'filled'`:
```js
f.key === 'vector' ? { threshold: 128, smoothing: 2, vectorMode: 'filled' }
```

### 2. `filters.js` — `case 'vector'`

Read `params.vectorMode` (default `'filled'`) and branch on fill vs. stroke:

```js
case 'vector': {
  const threshold = params.threshold ?? 128;
  const smoothing = params.smoothing ?? 2;
  const mode = params.vectorMode ?? 'filled';
  const contours = vectorTrace(canvas, threshold, smoothing);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const contour of contours) {
    ctx.beginPath();
    ctx.moveTo(contour[0][0], contour[0][1]);
    for (let i = 1; i < contour.length; i++) {
      ctx.lineTo(contour[i][0], contour[i][1]);
    }
    ctx.closePath();
    if (mode === 'outline') {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#000000';
      ctx.fill();
    }
  }
  break;
}
```

### 3. `pdfExport.js` — `drawVectorTile()`

Add `vectorMode` parameter (default `'filled'`). Branch on filled vs. outline:

**Filled mode** — combine all contours into one compound path and draw with `'f*'`:
```js
if (vectorMode === 'filled') {
  const allOps = [];
  for (const contour of contours) {
    if (contour.length < 3) continue;
    for (let i = 0; i < contour.length; i++) {
      const px = contour[i][0] * scaleX - tileOriginX_mm + MARGIN;
      const py = contour[i][1] * scaleY - tileOriginY_mm + MARGIN;
      allOps.push({ op: i === 0 ? 'm' : 'l', c: [px, py] });
    }
    allOps.push({ op: 'h', c: [] });
  }
  doc.setFillColor(invert ? 255 : 0);
  doc.path(allOps, 'f*');
}
```

**Outline mode** — stroke each contour individually (current behavior, already works):
```js
else {
  doc.setDrawColor(invert ? 255 : 0);
  doc.setLineWidth(0.3);
  for (const contour of contours) {
    if (contour.length < 3) continue;
    const pathOps = [];
    for (let i = 0; i < contour.length; i++) {
      const px = contour[i][0] * scaleX - tileOriginX_mm + MARGIN;
      const py = contour[i][1] * scaleY - tileOriginY_mm + MARGIN;
      pathOps.push({ op: i === 0 ? 'm' : 'l', c: [px, py] });
    }
    pathOps.push({ op: 'h', c: [] });
    doc.path(pathOps).stroke();
  }
}
```

Update `generateTiledPDF` to accept and pass through `vectorMode`:
- Add `vectorMode = 'filled'` to destructured params
- Pass `vectorMode` to `drawVectorTile()`

### 4. `App.jsx`

Pass `vectorMode` to `generateTiledPDF`:
```js
vectorMode: filterParams.vectorMode ?? 'filled',
```

## Edge Cases

- If user switches from Filled to Outline mid-session, preview updates immediately
- Invert + Filled: background black (`fillRect` with `#000`), contours white — handled by post-filter invert in `filters.js` (already exists), and by `invert` flag in `drawVectorTile`
- Very complex images with many contours: no performance change — same contour data, just different draw call
