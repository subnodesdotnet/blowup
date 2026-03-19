import { RotateCcw } from 'lucide-react';

const FILTERS = [
  { key: 'none', label: 'Original' },
  { key: 'grayscale', label: 'Grayscale' },
  { key: 'bw', label: 'Black & White', hasThreshold: true },
  { key: 'contrast', label: 'Contrast', hasAmount: true, min: -255, max: 255, default: 50 },
  { key: 'brightness', label: 'Brightness', hasAmount: true, min: -255, max: 255, default: 30 },
  { key: 'sepia', label: 'Sepia' },
  { key: 'vector', label: 'Vector', hasThreshold: true, hasSmoothing: true },
];

export default function FilterPanel({ filter, params, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Filters</h3>
        {filter !== 'none' && (
          <button
            onClick={() => onChange('none', {})}
            className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => onChange(
              f.key,
              f.key === 'bw' ? { threshold: 128 }
                : f.key === 'vector' ? { threshold: 128, smoothing: 2, vectorMode: 'filled' }
                : f.hasAmount ? { amount: f.default }
                : {}
            )}
            className={`
              text-xs px-3 py-1.5 rounded-md transition-colors text-left
              ${filter === f.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Threshold slider (B&W and Vector) */}
      {(filter === 'bw' || filter === 'vector') && (
        <div className="space-y-1">
          <label className="text-xs text-gray-500">Threshold: {params.threshold ?? 128}</label>
          <input
            type="range"
            min="0"
            max="255"
            value={params.threshold ?? 128}
            onChange={(e) => onChange(filter, { ...params, threshold: Number(e.target.value) })}
            className="w-full h-1.5 accent-blue-600"
          />
        </div>
      )}

      {/* Smoothing slider (Vector only) */}
      {filter === 'vector' && (
        <div className="space-y-1">
          <label className="text-xs text-gray-500">Smoothing: {params.smoothing ?? 2}</label>
          <input
            type="range"
            min="0"
            max="5"
            value={params.smoothing ?? 2}
            onChange={(e) => onChange(filter, { ...params, smoothing: Number(e.target.value) })}
            className="w-full h-1.5 accent-blue-600"
          />
        </div>
      )}

      {/* Vector mode toggle (Vector only) */}
      {filter === 'vector' && (
        <div className="flex gap-1">
          {['filled', 'outline'].map((mode) => (
            <button
              key={mode}
              onClick={() => onChange(filter, { ...params, vectorMode: mode })}
              className={`flex-1 text-xs py-1 rounded-md transition-colors ${
                (params.vectorMode ?? 'filled') === mode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* Amount slider (Contrast, Brightness) */}
      {(filter === 'contrast' || filter === 'brightness') && (
        <div className="space-y-1">
          <label className="text-xs text-gray-500">
            Amount: {params.amount ?? 0}
          </label>
          <input
            type="range"
            min="-255"
            max="255"
            value={params.amount ?? 0}
            onChange={(e) => onChange(filter, { ...params, amount: Number(e.target.value) })}
            className="w-full h-1.5 accent-blue-600"
          />
        </div>
      )}

      {/* Invert toggle (available for all filters except Original) */}
      {filter !== 'none' && (
        <label className="flex items-center gap-2 text-xs text-gray-500 pt-1">
          <input
            type="checkbox"
            checked={params.invert ?? false}
            onChange={() => onChange(filter, { ...params, invert: !params.invert })}
            className="accent-blue-600"
          />
          Invert
        </label>
      )}
    </div>
  );
}
