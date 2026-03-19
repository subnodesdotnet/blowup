import { PAPER_SIZES, calcTileInfo } from '../export/pdfExport.js';

const paperKeys = Object.keys(PAPER_SIZES);

export default function SizePanel({ settings, onChange, imageAspect }) {
  const { targetW, targetH, unit, paperKey, orientation, overlap } = settings;

  // Target dimensions: cm→mm (×10), in→mm (×25.4)
  function targetToMM(val) {
    return unit === 'in' ? val * 25.4 : val * 10;
  }

  // Overlap: already in mm when unit=cm, convert from inches when unit=in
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

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-800">Size & Paper</h3>

      {/* Target size */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 w-10">Width</label>
          <input
            type="number"
            min="1"
            step="0.1"
            value={targetW}
            onChange={(e) => handleTargetW(e.target.value)}
            className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 w-10">Height</label>
          <input
            type="number"
            min="1"
            step="0.1"
            value={targetH}
            onChange={(e) => handleTargetH(e.target.value)}
            className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 w-10">Unit</label>
          <select
            value={unit}
            onChange={(e) => {
              const newUnit = e.target.value;
              if (newUnit !== unit) {
                const conv = newUnit === 'in' ? (v) => Number((v / 25.4).toFixed(2)) : (v) => Number((v * 25.4).toFixed(1));
                onChange({ ...settings, unit: newUnit, targetW: conv(targetW), targetH: conv(targetH), overlap: conv(overlap) });
              }
            }}
            className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-400"
          >
            <option value="cm">cm</option>
            <option value="in">inches</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs text-gray-500">
          <input
            type="checkbox"
            checked={settings.lockAspect}
            onChange={(e) => onChange({ ...settings, lockAspect: e.target.checked })}
            className="accent-blue-600"
          />
          Lock aspect ratio
        </label>
      </div>

      {/* Paper format */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 w-10">Paper</label>
          <select
            value={paperKey}
            onChange={(e) => onChange({ ...settings, paperKey: e.target.value })}
            className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-400"
          >
            {paperKeys.map((k) => (
              <option key={k} value={k}>
                {k} ({PAPER_SIZES[k].w} × {PAPER_SIZES[k].h} mm)
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 w-10">Orient</label>
          <div className="flex gap-1 flex-1">
            {['portrait', 'landscape'].map((o) => (
              <button
                key={o}
                onClick={() => onChange({ ...settings, orientation: o })}
                className={`flex-1 text-xs py-1 rounded-md transition-colors ${
                  orientation === o ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
        <label className="text-xs text-gray-500 w-10">Overlap</label>
        <input
          type="number"
          min="0"
          step="1"
          value={overlap}
          onChange={(e) => onChange({ ...settings, overlap: Number(e.target.value) })}
          className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-blue-400"
        />
        <span className="text-xs text-gray-400">{unit === 'in' ? 'in' : 'mm'}</span>
      </div>

      {/* Tile info */}
      <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-1">
        <p>{tileInfo.rows} rows × {tileInfo.cols} columns</p>
        <p className="font-medium text-gray-800">{tileInfo.total} pages total</p>
      </div>
    </div>
  );
}
