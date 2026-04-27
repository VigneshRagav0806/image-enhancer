/**
 * CENTER PANEL — Side-by-side original vs processed image display.
 */

export default function ImageViewer({ originalSrc, processedSrc, loading, selectedFilter }) {
  return (
    <div className="flex-1 flex gap-0 min-w-0 overflow-hidden">
      <ImagePane
        title="Original"
        src={originalSrc}
        badge="INPUT"
        badgeColor="bg-[#2a2f45] text-[#7b82a8]"
        placeholder="Upload an image to get started"
        loading={false}
      />
      <div className="w-px bg-[#2a2f45]" />
      <ImagePane
        title="Processed"
        src={processedSrc}
        badge="OUTPUT"
        badgeColor="bg-[#3b5bdb]/20 text-[#7b9ef5]"
        placeholder={originalSrc ? 'Select a filter to process' : 'Awaiting input image'}
        loading={loading}
        filterLabel={selectedFilter}
      />
    </div>
  );
}

function ImagePane({ title, src, badge, badgeColor, placeholder, loading, filterLabel }) {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#0f1117]">
      {/* Pane header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2f45] bg-[#141824]">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${badgeColor}`}>
            {badge}
          </span>
          <span className="text-sm font-medium text-[#c8cfe8]">{title}</span>
        </div>
        {filterLabel && badge === 'OUTPUT' && (
          <span className="text-[11px] text-[#3b5bdb] font-medium">
            {filterLabel.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </span>
        )}
      </div>

      {/* Image area */}
      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f1117]/80 z-10 gap-3">
            <div className="w-10 h-10 border-2 border-[#3b5bdb] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-[#7b82a8]">Processing…</span>
          </div>
        )}

        {src ? (
          <img
            src={src}
            alt={title}
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-opacity duration-300"
            style={{ opacity: loading ? 0.3 : 1 }}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-center select-none">
            <div className="w-16 h-16 rounded-2xl bg-[#1a1f35] border border-[#2a2f45] flex items-center justify-center">
              <svg className="w-8 h-8 text-[#3b4263]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 21h18M3 3h18" />
              </svg>
            </div>
            <p className="text-sm text-[#4a5070] max-w-[160px] leading-relaxed">{placeholder}</p>
          </div>
        )}
      </div>
    </div>
  );
}
