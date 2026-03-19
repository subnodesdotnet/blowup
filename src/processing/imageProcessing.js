// Image processing utilities (cherry-picked from StencilForge)
// Removed MAX_PROCESS_DIM cap — BlowUp needs full resolution for printing

export function getImageCanvas(image, maxDim = null) {
  const scale = maxDim
    ? Math.min(1, maxDim / Math.max(image.width, image.height))
    : 1;
  const w = Math.round(image.width * scale);
  const h = Math.round(image.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, w, h);
  return { canvas, ctx, imageData: ctx.getImageData(0, 0, w, h), w, h };
}

export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
