// Canvas-based pixel filters for BlowUp
// B&W threshold logic cherry-picked from StencilForge's generateMaskBW

import { vectorTrace } from './vectorTrace.js';

// Single source of truth for the params shared between preview and export.
// App.jsx used to repeat these literals, so preview and PDF could silently diverge.
export const FILTER_DEFAULTS = {
  threshold: 128,
  smoothing: 2,
  vectorMode: 'filled',
  invert: false,
};

export function applyFilter(canvas, filterType, params = {}) {
  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imageData.data;

  switch (filterType) {
    case 'grayscale':
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        d[i] = d[i + 1] = d[i + 2] = lum;
      }
      ctx.putImageData(imageData, 0, 0);
      break;

    case 'bw': {
      const threshold = params.threshold ?? FILTER_DEFAULTS.threshold;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const val = lum < threshold ? 0 : 255;
        d[i] = d[i + 1] = d[i + 2] = val;
      }
      ctx.putImageData(imageData, 0, 0);
      break;
    }

    case 'contrast': {
      const amount = params.amount ?? 50;
      const factor = (259 * (amount + 255)) / (255 * (259 - amount));
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.max(0, Math.min(255, factor * (d[i] - 128) + 128));
        d[i + 1] = Math.max(0, Math.min(255, factor * (d[i + 1] - 128) + 128));
        d[i + 2] = Math.max(0, Math.min(255, factor * (d[i + 2] - 128) + 128));
      }
      ctx.putImageData(imageData, 0, 0);
      break;
    }

    case 'brightness': {
      const amount = params.amount ?? 30;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.max(0, Math.min(255, d[i] + amount));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + amount));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + amount));
      }
      ctx.putImageData(imageData, 0, 0);
      break;
    }

    case 'sepia':
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
        d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
        d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
      }
      ctx.putImageData(imageData, 0, 0);
      break;

    case 'vector': {
      const threshold = params.threshold ?? FILTER_DEFAULTS.threshold;
      const smoothing = params.smoothing ?? FILTER_DEFAULTS.smoothing;
      const mode = params.vectorMode ?? FILTER_DEFAULTS.vectorMode;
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

    case 'none':
    default:
      break;
  }

  // Post-filter invert (applies to any filter result)
  if (params.invert && filterType !== 'none') {
    const postData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pd = postData.data;
    for (let i = 0; i < pd.length; i += 4) {
      pd[i] = 255 - pd[i];
      pd[i + 1] = 255 - pd[i + 1];
      pd[i + 2] = 255 - pd[i + 2];
    }
    ctx.putImageData(postData, 0, 0);
  }
}

export function cloneCanvas(source) {
  const clone = document.createElement('canvas');
  clone.width = source.width;
  clone.height = source.height;
  clone.getContext('2d').drawImage(source, 0, 0);
  return clone;
}
