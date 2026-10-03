import { useState, useRef, useEffect, useCallback } from 'react';
import { Download, Trash2, Sun, Moon, Sparkles } from 'lucide-react';
import ImageUpload from './components/ImageUpload.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import SizePanel from './components/SizePanel.jsx';
import TilePreview from './components/TilePreview.jsx';
import Footer from './components/Footer.jsx';
import Imprint from './pages/Imprint.jsx';
import Terms from './pages/Terms.jsx';
import Privacy from './pages/Privacy.jsx';
import { applyFilter, cloneCanvas, FILTER_DEFAULTS } from './processing/filters.js';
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

const LEGAL_PAGES = { imprint: Imprint, terms: Terms, privacy: Privacy };

const THEMES = [
  { id: 'light', icon: Sun, label: 'Light' },
  { id: 'dark', icon: Moon, label: 'Dark' },
  { id: 'pastel', icon: Sparkles, label: 'Pastel' },
];

export default function App() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState('');
  const [filter, setFilter] = useState('none');
  const [filterParams, setFilterParams] = useState({});
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [exporting, setExporting] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [theme, setTheme] = useState(() => localStorage.getItem('blowup-theme') || 'light');
  const [page, setPage] = useState(null);

  const canvasRef = useRef(null);
  const originalCanvasRef = useRef(null);

  const imageAspect = image ? image.width / image.height : 1;

  useEffect(() => {
    document.documentElement.classList.remove('theme-dark', 'theme-pastel');
    if (theme !== 'light') document.documentElement.classList.add(`theme-${theme}`);
    localStorage.setItem('blowup-theme', theme);
  }, [theme]);

  const updatePreview = useCallback(() => {
    if (!image || !canvasRef.current) return;

    if (!originalCanvasRef.current) {
      originalCanvasRef.current = getImageCanvas(image, 1200);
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
        const fullCanvas = getImageCanvas(image);
        applyFilter(fullCanvas, filter, filterParams);

        const targetToMM = settings.unit === 'in' ? (v) => v * 25.4 : (v) => v * 10;
        const overlapToMM = settings.unit === 'in' ? (v) => v * 25.4 : (v) => v;

        let contours = null;
        let contourW = 0;
        let contourH = 0;
        if (filter === 'vector') {
          const traceCanvas = getImageCanvas(image);
          contours = vectorTrace(
            traceCanvas,
            filterParams.threshold ?? FILTER_DEFAULTS.threshold,
            filterParams.smoothing ?? FILTER_DEFAULTS.smoothing,
          );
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
          invert: filterParams.invert ?? FILTER_DEFAULTS.invert,
          vectorMode: filterParams.vectorMode ?? FILTER_DEFAULTS.vectorMode,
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

  const LegalPage = page ? LEGAL_PAGES[page] : null;

  return (
    <div className="min-h-screen bg-[var(--c-bg)] flex flex-col">
      {/* Header */}
      <header className="border-b border-[var(--c-border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1
            className="text-xl font-bold text-[var(--c-text)] tracking-tight cursor-pointer"
            onClick={() => setPage(null)}
          >
            BlowUp
          </h1>
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <div className="flex items-center gap-0.5 bg-[var(--c-surface)] rounded-lg p-1">
              {THEMES.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  title={label}
                  className={`p-1.5 rounded-md transition-colors ${
                    theme === id
                      ? 'bg-[var(--c-accent)] text-[var(--c-accent-text)]'
                      : 'text-[var(--c-text-muted)] hover:text-[var(--c-text)] hover:bg-[var(--c-surface-hover)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
            {image && !page && (
              <>
                <button
                  onClick={handleClear}
                  className="text-xs text-[var(--c-text-muted)] hover:text-[var(--c-text)] flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-[var(--c-surface)]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
                <button
                  onClick={handleExport}
                  disabled={exporting}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-[var(--c-accent)] text-[var(--c-accent-text)] text-sm font-medium rounded-md hover:bg-[var(--c-accent-hover)] disabled:opacity-50 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? 'Exporting…' : 'Export PDF'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {LegalPage ? (
          <LegalPage onBack={() => setPage(null)} />
        ) : (
          <div className="max-w-6xl mx-auto px-6 py-8">
            {!image ? (
              <div className="max-w-lg mx-auto mt-24">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">Blow up any image</h2>
                  <p className="text-sm text-[var(--c-text-muted)]">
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
                  <div className="border-t border-[var(--c-border)]" />
                  <SizePanel
                    settings={settings}
                    onChange={setSettings}
                    imageAspect={imageAspect}
                  />
                  <div className="border-t border-[var(--c-border)]" />
                  <TilePreview settings={settings} unit={settings.unit} previewCanvas={canvasRef.current} previewVersion={previewVersion} />
                </div>

                {/* Preview */}
                <div className="flex-1 min-w-0">
                  <div className="bg-[var(--c-surface)] rounded-xl border border-[var(--c-border)] p-4 flex items-center justify-center min-h-[500px]">
                    <canvas
                      ref={canvasRef}
                      className="max-w-full max-h-[85vh] object-contain rounded shadow-sm"
                    />
                  </div>
                  <p className="text-xs text-[var(--c-text-muted)] mt-2 text-center">
                    {fileName} — {image.width} × {image.height} px
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer onNav={setPage} />
    </div>
  );
}
