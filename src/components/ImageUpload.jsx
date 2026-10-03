import { useState, useRef } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { loadImage } from '../processing/imageProcessing.js';

export default function ImageUpload({ onImageLoad }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // Reuses loadImage() instead of repeating the FileReader dance. The inline copy had
  // no error path, so a corrupt file failed silently.
  async function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    setError('');
    try {
      onImageLoad(await loadImage(file), file.name);
    } catch {
      setError('That file could not be read as an image. Try another one.');
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }

  function onDragOver(e) {
    e.preventDefault();
    setDragOver(true);
  }

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={() => setDragOver(false)}
      onClick={() => inputRef.current?.click()}
      className={`
        border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
        ${dragOver
          ? 'border-[var(--c-accent)] bg-[var(--c-surface-hover)]'
          : 'border-[var(--c-border)] hover:border-[var(--c-text-muted)] bg-[var(--c-surface)]'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
      <div className="flex flex-col items-center gap-3">
        <div className="p-4 rounded-full bg-[var(--c-surface-hover)]">
          {dragOver ? (
            <ImageIcon className="w-8 h-8 text-[var(--c-accent)]" />
          ) : (
            <Upload className="w-8 h-8 text-[var(--c-text-muted)]" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--c-text)]">
            Drop an image here or click to browse
          </p>
          <p className="text-xs text-[var(--c-text-muted)] mt-1">
            JPG, PNG, GIF, WebP
          </p>
          {error && (
            <p role="alert" className="text-xs text-red-600 mt-2">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
