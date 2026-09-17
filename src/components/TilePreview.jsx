import { useRef, useEffect } from 'react';
import { calcTileInfo } from '../export/pdfExport.js';

export default function TilePreview({ settings, unit, previewCanvas, previewVersion }) {
  const containerRef = useRef(null);

  function targetToMM(val) {
    return unit === 'in' ? val * 25.4 : val * 10;
  }
  function overlapToMM(val) {
    return unit === 'in' ? val * 25.4 : val;
  }

  const { targetW, targetH, paperKey, orientation, overlap } = settings;
  const targetW_mm = targetToMM(targetW);
  const targetH_mm = targetToMM(targetH);
  const overlap_mm = overlapToMM(overlap);

  const info = calcTileInfo({
    paperKey,
    orientation,
    targetW_mm,
    targetH_mm,
    overlap_mm,
  });

  const { rows, cols, tileW, tileH, printW, printH } = info;
  const maxGridW = 240;
  const cellW = Math.min(60, maxGridW / cols);
  const cellH = cellW * (printH / printW);

  useEffect(() => {
    if (!previewCanvas || !containerRef.current) return;

    const tileCanvases = containerRef.current.querySelectorAll('canvas[data-tile]');
    tileCanvases.forEach((tc) => {
      const r = Number(tc.dataset.row);
      const c = Number(tc.dataset.col);
      const ctx = tc.getContext('2d');

      const srcX = (c * tileW / targetW_mm) * previewCanvas.width;
      const srcY = (r * tileH / targetH_mm) * previewCanvas.height;
      const srcW = (printW / targetW_mm) * previewCanvas.width;
      const srcH = (printH / targetH_mm) * previewCanvas.height;

      tc.width = Math.round(cellW * 2);
      tc.height = Math.round(cellH * 2);

      ctx.drawImage(
        previewCanvas,
        Math.floor(srcX), Math.floor(srcY),
        Math.ceil(srcW), Math.ceil(srcH),
        0, 0,
        tc.width, tc.height
      );

      if (overlap_mm > 0) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        const oPxW = tc.width * (overlap_mm / printW);
        const oPxH = tc.height * (overlap_mm / printH);

        if (c > 0) ctx.fillRect(0, 0, oPxW, tc.height);
        if (c < cols - 1) ctx.fillRect(tc.width - oPxW, 0, oPxW, tc.height);
        if (r > 0) ctx.fillRect(0, 0, tc.width, oPxH);
        if (r < rows - 1) ctx.fillRect(0, tc.height - oPxH, tc.width, oPxH);
      }
    });
  }, [previewCanvas, previewVersion, rows, cols, tileW, tileH, printW, printH, targetW_mm, targetH_mm, overlap_mm, cellW, cellH]);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-[var(--c-text)]">Tile Layout</h3>
      <div
        ref={containerRef}
        className="inline-grid gap-0.5 border border-[var(--c-border)] rounded-lg p-2 bg-[var(--c-surface)]"
        style={{ gridTemplateColumns: `repeat(${cols}, ${cellW}px)` }}
      >
        {Array.from({ length: rows * cols }, (_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          return (
            <div
              key={i}
              className="relative border border-[var(--c-border)] rounded-sm overflow-hidden"
              style={{ width: cellW, height: cellH }}
            >
              <canvas
                data-tile="true"
                data-row={r}
                data-col={c}
                className="w-full h-full"
              />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] text-white font-medium drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">
                R{r + 1}C{c + 1}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
