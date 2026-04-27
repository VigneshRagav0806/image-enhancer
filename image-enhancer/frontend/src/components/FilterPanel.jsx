/**
 * LEFT PANEL — Enhancement Techniques filter menu.
 */

const FILTERS = [
  { id: 'contrast_stretching',    label: 'Contrast Stretching' },
  { id: 'histogram_equalization', label: 'Histogram Equalization' },
  { id: 'gamma_correction',       label: 'Gamma Correction' },
  { id: 'gaussian_blur',          label: 'Gaussian Blur' },
  { id: 'median_filter',          label: 'Median Filter' },
  { id: 'sobel_edge_detection',   label: 'Sobel Edge Detection' },
];

export default function FilterPanel({ selected, onSelect, disabled, loading }) {
  return (
    <aside className="w-[250px] min-w-[220px] bg-[#141824] border-r border-[#2a2f45] flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#2a2f45]">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7b82a8]">
          Enhancement Techniques
        </h2>
      </div>

      {/* Filter buttons */}
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {FILTERS.map((f) => {
          const isActive = selected === f.id;
          const isDisabled = disabled || loading;
          return (
            <button
              key={f.id}
              onClick={() => !isDisabled && onSelect(f.id)}
              disabled={isDisabled}
              className={[
                'w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                'flex items-center gap-2',
                isDisabled
                  ? 'opacity-40 cursor-not-allowed text-[#7b82a8]'
                  : 'cursor-pointer',
                isActive && !isDisabled
                  ? 'bg-[#3b5bdb] text-white shadow-lg shadow-[#3b5bdb]/30'
                  : !isDisabled
                  ? 'text-[#a8b0d0] hover:bg-[#1e2438] hover:text-white'
                  : '',
              ].join(' ')}
            >
              {/* Active indicator dot */}
              <span
                className={[
                  'w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all',
                  isActive && !isDisabled ? 'bg-white' : 'bg-[#3b4263]',
                ].join(' ')}
              />
              {f.label}
            </button>
          );
        })}
      </nav>

      {/* Hint when no image */}
      {disabled && (
        <div className="px-5 pb-5">
          <p className="text-[11px] text-[#4a5070] text-center leading-relaxed">
            Upload an image to enable filters
          </p>
        </div>
      )}
    </aside>
  );
}
