import { PAPER_SIZES, calcTileInfo } from '../export/pdfExport.js';

const paperKeys = Object.keys(PAPER_SIZES);

export default function SizePanel({ settings, onChange, imageAspect }) {
  const { targetW, targetH, unit, paperKey, orientation, overlap } = settings;

  function targetToMM(val) {
    return unit === 'in' ? val * 25.4 : val * 10;
  }

  function overlapToMM(val) {
    return unit === 'in' ? val * 25.4 : val;
  }

  function handleTargetW(val) {
    const w = Number(val);
    if (imageAspect && settings.lockAspect) {
      onChange({ ...settings, targetW: w, targetH: Number((w / imageAspect).toFixed(1)) });
    } else {
      onChange({ ...settings, targetW: w });
    }
  }

  function handleTargetH(val) {
    const h = Number(val);
    if (imageAspect && settings.lockAspect) {
      onChange({ ...settings, targetH: h, targetW: Number((h * imageAspect).toFixed(1)) });
    } else {
      onChange({ ...settings, targetH: h });
    }
  }

  const targetW_mm = targetToMM(targetW);
  const targetH_mm = targetToMM(targetH);
  const overlap_mm = overlapToMM(overlap);

  const tileInfo = calcTileInfo({ paperKey, orientation, targetW_mm, targetH_mm, overlap_mm });

  const inputClass = "flex-1 px-2 py-1 text-sm border border-[var(--c-border)] rounded-md focus:outline-none focus:border-[var(--c-accent)] bg-[var(--c-bg)] text-[var(--c-text)]";

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--c-text)]">Size & Paper</h3>

      {/* Target size */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--c-text-muted)] w-10">Width</label>
          <input
            type="number"
            min="1"
            step="0.1"
            value={targetW}
            onChange={(e) => handleTargetW(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--c-text-muted)] w-10">Height</label>
          <input
            type="number"
            min="1"
            step="0.1"
            value={targetH}
            onChange={(e) => handleTargetH(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--c-text-muted)] w-10">Unit</label>
          <select
            value={unit}
            onChange={(e) => {
              const newUnit = e.target.value;
              if (newUnit !== unit) {
                const conv = newUnit === 'in' ? (v) => Number((v / 25.4).toFixed(2)) : (v) => Number((v * 25.4).toFixed(1));
                onChange({ ...settings, unit: newUnit, targetW: conv(targetW), targetH: conv(targetH), overlap: conv(overlap) });
              }
            }}
            className={inputClass}
          >
            <option value="cm">cm</option>
            <option value="in">inches</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs text-[var(--c-text-muted)]">
          <input
            type="checkbox"
            checked={settings.lockAspect}
            onChange={(e) => onChange({ ...settings, lockAspect: e.target.checked })}
            className="accent-[var(--c-accent)]"
          />
          Lock aspect ratio
        </label>
      </div>

      {/* Paper format */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--c-text-muted)] w-10">Paper</label>
          <select
            value={paperKey}
            onChange={(e) => onChange({ ...settings, paperKey: e.target.value })}
            className={inputClass}
          >
            {paperKeys.map((k) => (
              <option key={k} value={k}>
                {k} ({PAPER_SIZES[k].w} × {PAPER_SIZES[k].h} mm)
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-[var(--c-text-muted)] w-10">Orient</label>
          <div className="flex gap-1 flex-1">
            {['portrait', 'landscape'].map((o) => (
              <button
                key={o}
                onClick={() => onChange({ ...settings, orientation: o })}
                className={`flex-1 text-xs py-1 rounded-md transition-colors ${
                  orientation === o
                    ? 'bg-[var(--c-accent)] text-[var(--c-accent-text)]'
                    : 'bg-[var(--c-surface-hover)] text-[var(--c-text-muted)] hover:bg-[var(--c-border)]'
                }`}
              >
                {o.charAt(0).toUpperCase() + o.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Overlap */}
      <div className="flex items-center gap-2">
        <label className="text-xs text-[var(--c-text-muted)] w-10">Overlap</label>
        <input
          type="number"
          min="0"
          step="1"
          value={overlap}
          onChange={(e) => onChange({ ...settings, overlap: Number(e.target.value) })}
          className={inputClass}
        />
        <span className="text-xs text-[var(--c-text-muted)]">{unit === 'in' ? 'in' : 'mm'}</span>
      </div>

      {/* Tile info */}
      <div className="bg-[var(--c-surface)] rounded-lg p-3 text-xs text-[var(--c-text-muted)] space-y-1">
        <p>{tileInfo.rows} rows × {tileInfo.cols} columns</p>
        <p className="font-medium text-[var(--c-text)]">{tileInfo.total} pages total</p>
      </div>
    </div>
  );
}
