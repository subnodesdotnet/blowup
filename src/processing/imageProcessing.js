// Image processing utilities (cherry-picked from StencilForge)
// Removed MAX_PROCESS_DIM cap — BlowUp needs full resolution for printing

// Returns the canvas only. It used to also return ctx, w, h and a full getImageData()
// snapshot; no caller ever read them, and at print resolution that snapshot is a ~100MB
// throwaway allocation per call (three per export).
export function getImageCanvas(image, maxDim = null) {
  const scale = maxDim
    ? Math.min(1, maxDim / Math.max(image.width, image.height))
    : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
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
