import { jsPDF } from 'jspdf';

// Paper sizes in mm (from StencilForge + US sizes added)
export const PAPER_SIZES = {
  A5: { w: 148, h: 210 },
  A4: { w: 210, h: 297 },
  A3: { w: 297, h: 420 },
  A2: { w: 420, h: 594 },
  A1: { w: 594, h: 841 },
  A0: { w: 841, h: 1189 },
  Letter: { w: 215.9, h: 279.4 },
  Legal: { w: 215.9, h: 355.6 },
  Tabloid: { w: 279.4, h: 431.8 },
};

const MARGIN = 10; // mm margin on each side of the paper

export function generateTiledPDF({ canvas, paperKey, orientation, targetW_mm, targetH_mm, overlap_mm, useVector = false, contours = null, contourW = 0, contourH = 0, invert = false, vectorMode = 'filled' }) {
  const paper = PAPER_SIZES[paperKey];
  const pw = orientation === 'landscape' ? paper.h : paper.w;
  const ph = orientation === 'landscape' ? paper.w : paper.h;

  // Printable area per page (inside margins)
  const printW = pw - 2 * MARGIN;
  const printH = ph - 2 * MARGIN;

  // Effective tile size (printable area minus overlap on shared edges)
  const tileW = printW - overlap_mm;
  const tileH = printH - overlap_mm;

  const cols = Math.ceil(targetW_mm / tileW);
  const rows = Math.ceil(targetH_mm / tileH);

  const doc = new jsPDF({
    orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [pw, ph],
  });

  // Cover page
  addCoverPage(doc, canvas, { paperKey, orientation, targetW_mm, targetH_mm, overlap_mm, cols, rows, pw, ph, useVector });

  // Generate tiles
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      doc.addPage([pw, ph], orientation === 'landscape' ? 'landscape' : 'portrait');

      if (contours && contours.length > 0) {
        // Vector tile: native PDF vector paths
        drawVectorTile(doc, contours, contourW, contourH, targetW_mm, targetH_mm, tileW, tileH, printW, printH, row, col, invert, vectorMode);
      } else {
        // Raster tile — extract region from canvas as image
        const srcX = (col * tileW / targetW_mm) * canvas.width;
        const srcY = (row * tileH / targetH_mm) * canvas.height;
        const srcW = (printW / targetW_mm) * canvas.width;
        const srcH = (printH / targetH_mm) * canvas.height;

        const tileCanvas = document.createElement('canvas');
        tileCanvas.width = Math.ceil(srcW);
        tileCanvas.height = Math.ceil(srcH);
        const tileCtx = tileCanvas.getContext('2d');
        tileCtx.drawImage(
          canvas,
          Math.floor(srcX), Math.floor(srcY),
          Math.ceil(srcW), Math.ceil(srcH),
          0, 0,
          tileCanvas.width, tileCanvas.height
        );

        const format = useVector ? 'PNG' : 'JPEG';
        const imgData = useVector
          ? tileCanvas.toDataURL('image/png')
          : tileCanvas.toDataURL('image/jpeg', 0.92);
        doc.addImage(imgData, format, MARGIN, MARGIN, printW, printH);
      }

      // Draw hairline cut markers
      drawCutMarkers(doc, pw, ph, MARGIN, printW, printH, overlap_mm, row, col, rows, cols);

      // Page label
      doc.setFontSize(7);
      doc.setTextColor(150);
      doc.text(`R${row + 1}C${col + 1}`, pw - MARGIN - 1, ph - 3, { align: 'right' });
    }
  }

  return doc;
}

function drawVectorTile(doc, contours, imgW, imgH, targetW_mm, targetH_mm, tileW, tileH, printW, printH, row, col, invert, vectorMode) {
  const tileOriginX_mm = col * tileW;
  const tileOriginY_mm = row * tileH;
  const scaleX = targetW_mm / imgW;
  const scaleY = targetH_mm / imgH;

  // Background fill
  doc.setFillColor(invert ? 0 : 255);
  doc.rect(MARGIN, MARGIN, printW, printH, 'F');

  // Clip to printable area
  doc.saveGraphicsState();
  doc.rect(MARGIN, MARGIN, printW, printH, null);
  doc.clip();

  if (vectorMode === 'filled') {
    // Combine all contours into one compound path with even-odd fill rule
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
    if (allOps.length > 0) {
      doc.setFillColor(invert ? 255 : 0);
      doc.path(allOps, 'f*');
    }
  } else {
    // Outline mode: stroke each contour as a native vector path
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

  doc.restoreGraphicsState();
}

function addCoverPage(doc, canvas, { paperKey, orientation, targetW_mm, targetH_mm, overlap_mm, cols, rows, pw, ph, useVector }) {
  doc.setFontSize(24);
  doc.setTextColor(30);
  doc.text('BlowUp', pw / 2, 30, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(80);
  doc.text('Tiled Print Assembly Guide', pw / 2, 40, { align: 'center' });

  // Thumbnail
  const thumbMaxW = pw - 60;
  const thumbMaxH = 100;
  const thumbScale = Math.min(thumbMaxW / canvas.width, thumbMaxH / canvas.height);
  const thumbW = canvas.width * thumbScale;
  const thumbH = canvas.height * thumbScale;
  const thumbX = (pw - thumbW) / 2;
  const thumbFormat = useVector ? 'PNG' : 'JPEG';
  const thumbData = useVector
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.8);
  doc.addImage(thumbData, thumbFormat, thumbX, 50, thumbW, thumbH);

  // Info
  const infoY = 50 + thumbH + 15;
  doc.setFontSize(9);
  doc.setTextColor(60);
  const info = [
    `Target size: ${targetW_mm.toFixed(1)} × ${targetH_mm.toFixed(1)} mm`,
    `Paper: ${paperKey} ${orientation} (${pw} × ${ph} mm)`,
    `Overlap: ${overlap_mm} mm`,
    `Pages: ${rows} rows × ${cols} columns = ${rows * cols} tiles`,
  ];
  info.forEach((line, i) => {
    doc.text(line, 30, infoY + i * 6);
  });

  // Assembly diagram
  const diagY = infoY + info.length * 6 + 10;
  const diagCellW = Math.min(20, (pw - 60) / cols);
  const diagCellH = Math.min(14, (ph - diagY - 30) / rows);
  const diagX = (pw - cols * diagCellW) / 2;

  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text('Assembly Layout:', 30, diagY - 3);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = diagX + c * diagCellW;
      const y = diagY + r * diagCellH;
      doc.setDrawColor(180);
      doc.setLineWidth(0.3);
      doc.rect(x, y, diagCellW, diagCellH);
      doc.setFontSize(6);
      doc.setTextColor(120);
      doc.text(`R${r + 1}C${c + 1}`, x + diagCellW / 2, y + diagCellH / 2 + 1, { align: 'center' });
    }
  }
}

function drawCutMarkers(doc, pw, ph, margin, printW, printH, overlap, row, col, rows, cols) {
  const markerLen = 8;

  // Trim boundary = the actual content edge (inside margin)
  const left = margin;
  const top = margin;
  const right = margin + printW;
  const bottom = margin + printH;

  // Hairline cut markers (0.25pt gray lines at corners)
  doc.setDrawColor(130);
  doc.setLineWidth(0.09); // ~0.25pt

  // Top-left corner
  doc.line(left - markerLen, top, left - 2, top);
  doc.line(left, top - markerLen, left, top - 2);

  // Top-right corner
  doc.line(right + 2, top, right + markerLen, top);
  doc.line(right, top - markerLen, right, top - 2);

  // Bottom-left corner
  doc.line(left - markerLen, bottom, left - 2, bottom);
  doc.line(left, bottom + 2, left, bottom + markerLen);

  // Bottom-right corner
  doc.line(right + 2, bottom, right + markerLen, bottom);
  doc.line(right, bottom + 2, right, bottom + markerLen);

  // Registration crosshairs at corners (small + marks)
  const crossSize = 3;
  doc.setLineWidth(0.07);
  [[left, top], [right, top], [left, bottom], [right, bottom]].forEach(([cx, cy]) => {
    doc.line(cx - crossSize, cy, cx + crossSize, cy);
    doc.line(cx, cy - crossSize, cx, cy + crossSize);
  });

  // Overlap zone indicators (dashed lines)
  if (overlap > 0) {
    doc.setDrawColor(200);
    doc.setLineWidth(0.15);

    // Left overlap (not on leftmost column)
    if (col > 0) {
      drawDashedLine(doc, left + overlap, top, left + overlap, bottom);
    }
    // Right overlap (not on rightmost column)
    if (col < cols - 1) {
      drawDashedLine(doc, right - overlap, top, right - overlap, bottom);
    }
    // Top overlap (not on top row)
    if (row > 0) {
      drawDashedLine(doc, left, top + overlap, right, top + overlap);
    }
    // Bottom overlap (not on bottom row)
    if (row < rows - 1) {
      drawDashedLine(doc, left, bottom - overlap, right, bottom - overlap);
    }
  }
}

function drawDashedLine(doc, x1, y1, x2, y2) {
  const dashLen = 3;
  const gapLen = 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / len;
  const uy = dy / len;
  let pos = 0;
  while (pos < len) {
    const end = Math.min(pos + dashLen, len);
    doc.line(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
    pos = end + gapLen;
  }
}

export function calcTileInfo({ paperKey, orientation, targetW_mm, targetH_mm, overlap_mm }) {
  const paper = PAPER_SIZES[paperKey];
  const pw = orientation === 'landscape' ? paper.h : paper.w;
  const ph = orientation === 'landscape' ? paper.w : paper.h;
  const printW = pw - 2 * MARGIN;
  const printH = ph - 2 * MARGIN;
  const tileW = printW - overlap_mm;
  const tileH = printH - overlap_mm;
  const cols = Math.ceil(targetW_mm / tileW);
  const rows = Math.ceil(targetH_mm / tileH);
  return { rows, cols, total: rows * cols, tileW, tileH, printW, printH, pw, ph };
}
