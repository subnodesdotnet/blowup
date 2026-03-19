// Vector tracing via marching squares — cherry-picked from StencilForge
// Pipeline: B&W mask → contour trace → simplify → smooth → filter

const MS_TABLE = [
  [],              // 0
  [[3, 2]],        // 1
  [[2, 1]],        // 2
  [[3, 1]],        // 3
  [[0, 1]],        // 4
  null,            // 5 SADDLE
  [[2, 0]],        // 6
  [[3, 0]],        // 7
  [[0, 3]],        // 8
  [[0, 2]],        // 9
  null,            // 10 SADDLE
  [[0, 1]],        // 11
  [[3, 1]],        // 12
  [[2, 1]],        // 13
  [[3, 2]],        // 14
  [],              // 15
];

function generateMaskBW(imageData, w, h, threshold, invert) {
  const mask = new Uint8Array(w * h);
  const d = imageData.data;
  for (let i = 0; i < w * h; i++) {
    const off = i * 4;
    const lum = 0.299 * d[off] + 0.587 * d[off + 1] + 0.114 * d[off + 2];
    const dark = lum < threshold;
    mask[i] = (invert ? !dark : dark) ? 1 : 0;
  }
  return mask;
}

function edgeMidpoint(edge, x, y) {
  switch (edge) {
    case 0: return [x * 2 + 1, y * 2];
    case 1: return [(x + 1) * 2, y * 2 + 1];
    case 2: return [x * 2 + 1, (y + 1) * 2];
    case 3: return [x * 2, y * 2 + 1];
    default: return [0, 0];
  }
}

function traceContours(mask, w, h) {
  const adjMap = new Map();
  const pointCoords = new Map();
  function addPoint(ix, iy) {
    const key = ix * 100000 + iy;
    if (!pointCoords.has(key)) {
      pointCoords.set(key, [ix / 2, iy / 2]);
      adjMap.set(key, []);
    }
    return key;
  }
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const tl = mask[y * w + x];
      const tr = mask[y * w + x + 1];
      const br = mask[(y + 1) * w + x + 1];
      const bl = mask[(y + 1) * w + x];
      const idx = (tl << 3) | (tr << 2) | (br << 1) | bl;
      let segs;
      if (idx === 5 || idx === 10) {
        const cx = Math.min(x + 1, w - 1);
        const cy = Math.min(y + 1, h - 1);
        const cv = mask[cy * w + cx];
        if (idx === 5) {
          segs = cv ? [[3, 0], [2, 1]] : [[3, 2], [0, 1]];
        } else {
          segs = cv ? [[0, 1], [3, 2]] : [[0, 3], [2, 1]];
        }
      } else {
        segs = MS_TABLE[idx];
      }
      for (const [e1, e2] of segs) {
        const [ix1, iy1] = edgeMidpoint(e1, x, y);
        const [ix2, iy2] = edgeMidpoint(e2, x, y);
        const k1 = addPoint(ix1, iy1);
        const k2 = addPoint(ix2, iy2);
        adjMap.get(k1).push(k2);
        adjMap.get(k2).push(k1);
      }
    }
  }
  const visited = new Set();
  const contours = [];
  for (const [startKey] of adjMap) {
    if (visited.has(startKey)) continue;
    const contour = [];
    let current = startKey;
    while (current !== undefined && !visited.has(current)) {
      visited.add(current);
      contour.push(pointCoords.get(current));
      const neighbors = adjMap.get(current);
      current = undefined;
      for (const n of neighbors) {
        if (!visited.has(n)) { current = n; break; }
      }
    }
    if (contour.length >= 4) contours.push(contour);
  }
  return contours;
}

function traceContoursWithPadding(mask, w, h) {
  const pw = w + 2, ph = h + 2;
  const padded = new Uint8Array(pw * ph);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      padded[(y + 1) * pw + (x + 1)] = mask[y * w + x];
    }
  }
  const contours = traceContours(padded, pw, ph);
  return contours.map(c => c.map(([cx, cy]) => [
    Math.max(0, Math.min(w, cx - 1)),
    Math.max(0, Math.min(h, cy - 1)),
  ]));
}

function perpDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplifyPath(pts, epsilon) {
  if (pts.length <= 2) return pts;
  let maxDist = 0, maxIdx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpDist(pts[i], pts[0], pts[pts.length - 1]);
    if (d > maxDist) { maxDist = d; maxIdx = i; }
  }
  if (maxDist > epsilon) {
    const left = simplifyPath(pts.slice(0, maxIdx + 1), epsilon);
    const right = simplifyPath(pts.slice(maxIdx), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [pts[0], pts[pts.length - 1]];
}

function contourArea(c) {
  let area = 0;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    area += c[j][0] * c[i][1] - c[i][0] * c[j][1];
  }
  return Math.abs(area / 2);
}

function chaikinSmooth(pts, iterations) {
  if (iterations <= 0 || pts.length < 3) return pts;
  let curr = pts;
  for (let iter = 0; iter < iterations; iter++) {
    const next = [];
    const n = curr.length;
    for (let i = 0; i < n; i++) {
      const a = curr[i], b = curr[(i + 1) % n];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    curr = next;
  }
  return curr;
}

export function vectorTrace(canvas, threshold = 128, smoothing = 2) {
  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const w = canvas.width;
  const h = canvas.height;

  const mask = generateMaskBW(imageData, w, h, threshold, false);
  let contours = traceContoursWithPadding(mask, w, h);
  contours = contours
    .map(c => simplifyPath(c, 1.5))
    .map(c => chaikinSmooth(c, smoothing))
    .filter(c => c.length >= 3 && contourArea(c) >= 20);

  return contours;
}
