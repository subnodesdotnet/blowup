import { useState, useRef, useEffect, useCallback } from 'react';
import { Download, Trash2 } from 'lucide-react';
import ImageUpload from './components/ImageUpload.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import SizePanel from './components/SizePanel.jsx';
import TilePreview from './components/TilePreview.jsx';
import { applyFilter, cloneCanvas } from './processing/filters.js';
import { getImageCanvas } from './processing/imageProcessing.js';
import { vectorTrace } from './processing/vectorTrace.js';
import { generateTiledPDF } from './export/pdfExport.js';

const DEFAULT_SETTINGS = {
  targetW: 100,
  targetH: 70,
  unit: 'cm',
  paperKey: 'A4',
  orientation: 'portrait',
  overlap: 10,
  lockAspect: true,
};

export default function App() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState('');
  const [filter, setFilter] = useState('none');
  const [filterParams, setFilterParams] = useState({});
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [exporting, setExporting] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);

  const canvasRef = useRef(null);
  const originalCanvasRef = useRef(null);

  const imageAspect = image ? image.width / image.height : 1;

  // Draw filtered preview
  const updatePreview = useCallback(() => {
    if (!image || !canvasRef.current) return;

    // Work from original canvas
    if (!originalCanvasRef.current) {
      const { canvas } = getImageCanvas(image, 1200);
      originalCanvasRef.current = canvas;
    }

    const preview = cloneCanvas(originalCanvasRef.current);
    applyFilter(preview, filter, filterParams);

    const displayCanvas = canvasRef.current;
    displayCanvas.width = preview.width;
    displayCanvas.height = preview.height;
    displayCanvas.getContext('2d').drawImage(preview, 0, 0);
    setPreviewVersion((v) => v + 1);
  }, [image, filter, filterParams]);

  useEffect(() => {
    updatePreview();
  }, [updatePreview]);

  function handleImageLoad(img, name) {
    setImage(img);
    setFileName(name);
    originalCanvasRef.current = null;
    setFilter('none');
    setFilterParams({});

    // Set initial target size based on image aspect
    const aspect = img.width / img.height;
    if (settings.lockAspect) {
      setSettings((s) => ({
        ...s,
        targetW: 100,
        targetH: Number((100 / aspect).toFixed(1)),
      }));
    }
  }

  function handleFilterChange(f, params) {
    setFilter(f);
    setFilterParams(params);
  }

  function handleExport() {
    if (!image) return;
    setExporting(true);

    requestAnimationFrame(() => {
      try {
        // Build full-res filtered canvas
        const { canvas: fullCanvas } = getImageCanvas(image);
        applyFilter(fullCanvas, filter, filterParams);

        // Target dimensions: cm→mm (×10), in→mm (×25.4)
        const targetToMM = settings.unit === 'in' ? (v) => v * 25.4 : (v) => v * 10;
        // Overlap: already in mm when unit=cm, convert from inches when unit=in
        const overlapToMM = settings.unit === 'in' ? (v) => v * 25.4 : (v) => v;

        // For vector filter: trace contours on full-res image and pass them to PDF
        // so they are drawn as native vector paths (resolution-independent)
        let contours = null;
        let contourW = 0;
        let contourH = 0;
        if (filter === 'vector') {
          const { canvas: traceCanvas } = getImageCanvas(image);
          contours = vectorTrace(traceCanvas, filterParams.threshold ?? 128, filterParams.smoothing ?? 2);
          contourW = traceCanvas.width;
          contourH = traceCanvas.height;
        }

        const doc = generateTiledPDF({
          canvas: fullCanvas,
          paperKey: settings.paperKey,
          orientation: settings.orientation,
          targetW_mm: targetToMM(settings.targetW),
          targetH_mm: targetToMM(settings.targetH),
          overlap_mm: overlapToMM(settings.overlap),
          useVector: filter === 'vector' || filter === 'bw',
          contours,
          contourW,
          contourH,
          invert: filterParams.invert ?? false,
          vectorMode: filterParams.vectorMode ?? 'filled',
        });

        const safeName = fileName.replace(/\.[^.]+$/, '') || 'blowup';
        doc.save(`${safeName}-blowup.pdf`);
      } catch (err) {
        console.error('Export failed:', err);
        alert('Export failed. The image may be too large. Try a smaller target size.');
      } finally {
        setExporting(false);
      }
    });
  }

  function handleClear() {
    setImage(null);
    setFileName('');
    originalCanvasRef.current = null;
    setFilter('none');
    setFilterParams({});
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">BlowUp</h1>
          {image && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleClear}
                className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-gray-50"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                {exporting ? 'Exporting…' : 'Export PDF'}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!image ? (
          <div className="max-w-lg mx-auto mt-24">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Blow up any image</h2>
              <p className="text-sm text-gray-500">
                Upload an image, apply filters, set your target size, and export as a tiled multi-page PDF with cut markers.
              </p>
            </div>
            <ImageUpload onImageLoad={handleImageLoad} />
          </div>
        ) : (
          <div className="flex gap-8">
            {/* Sidebar */}
            <div className="w-64 shrink-0 space-y-6">
              <FilterPanel filter={filter} params={filterParams} onChange={handleFilterChange} />
              <div className="border-t border-gray-100" />
              <SizePanel
                settings={settings}
                onChange={setSettings}
                imageAspect={imageAspect}
              />
              <div className="border-t border-gray-100" />
              <TilePreview settings={settings} unit={settings.unit} previewCanvas={canvasRef.current} previewVersion={previewVersion} />
            </div>

            {/* Preview */}
            <div className="flex-1 min-w-0">
              <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 flex items-center justify-center min-h-[500px]">
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[85vh] object-contain rounded shadow-sm"
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                {fileName} — {image.width} × {image.height} px
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
