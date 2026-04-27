/**
 * RIGHT PANEL — Upload section with drag & drop support.
 */

import { useRef, useState } from 'react';

export default function UploadPanel({ metadata, onFileSelected, loading }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file.');
      return;
    }
    onFileSelected(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  return (
    <aside className="w-[250px] min-w-[220px] bg-[#141824] border-l border-[#2a2f45] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#2a2f45]">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7b82a8]">
          Image Upload
        </h2>
      </div>

      <div className="flex flex-col gap-4 p-4 flex-1">
        {/* Drop zone */}
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => !loading && inputRef.current?.click()}
          className={[
            'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed',
            'py-8 px-4 cursor-pointer transition-all duration-200 select-none',
            dragging
              ? 'border-[#3b5bdb] bg-[#3b5bdb]/10 scale-[1.02]'
              : 'border-[#2a2f45] hover:border-[#3b5bdb]/60 hover:bg-[#1e2438]',
            loading ? 'opacity-50 cursor-not-allowed' : '',
          ].join(' ')}
        >
          {/* Upload icon */}
          <svg className="w-10 h-10 text-[#3b5bdb]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <p className="text-sm text-[#a8b0d0] text-center">
            Drag & drop or<br />
            <span className="text-[#3b5bdb] font-semibold">click to upload</span>
          </p>
          <p className="text-[11px] text-[#4a5070]">PNG, JPG, BMP, TIFF</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {/* Upload button */}
        <button
          onClick={() => !loading && inputRef.current?.click()}
          disabled={loading}
          className={[
            'w-full py-2.5 rounded-lg text-sm font-semibold transition-all duration-150',
            'bg-[#3b5bdb] hover:bg-[#4c6ef5] text-white shadow-md shadow-[#3b5bdb]/30',
            loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          ].join(' ')}
        >
          {loading ? 'Processing…' : 'Upload Image'}
        </button>

        {/* Metadata */}
        {metadata && (
          <div className="mt-2 rounded-xl bg-[#1a1f35] border border-[#2a2f45] p-4 flex flex-col gap-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-[#7b82a8] mb-1">
              File Info
            </h3>
            <MetaRow label="Name" value={metadata.filename} truncate />
            <MetaRow label="Resolution" value={`${metadata.width} × ${metadata.height}`} />
            <MetaRow label="Size" value={metadata.file_size} />
            <MetaRow label="Channels" value={metadata.channels === 3 ? 'RGB' : metadata.channels === 1 ? 'Grayscale' : String(metadata.channels)} />
          </div>
        )}
      </div>
    </aside>
  );
}

function MetaRow({ label, value, truncate }) {
  return (
    <div className="flex justify-between items-start gap-2">
      <span className="text-[11px] text-[#4a5070] flex-shrink-0">{label}</span>
      <span
        className={[
          'text-[12px] text-[#c8cfe8] font-medium text-right',
          truncate ? 'truncate max-w-[130px]' : '',
        ].join(' ')}
        title={truncate ? value : undefined}
      >
        {value}
      </span>
    </div>
  );
}
