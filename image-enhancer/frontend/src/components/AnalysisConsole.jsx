/**
 * BOTTOM PANEL — Scrollable analysis console with metrics and qualitative insights.
 */

import { useEffect, useRef } from 'react';

export default function AnalysisConsole({ logs, metrics, loading }) {
  const bottomRef = useRef(null);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const hasMetrics = metrics?.input && metrics?.output;

  return (
    <div className="h-[200px] min-h-[160px] bg-[#0a0d14] border-t border-[#2a2f45] flex flex-col">
      {/* Console header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e2438] bg-[#0f1117] flex-shrink-0">
        <div className="flex items-center gap-2">
          {/* Traffic-light dots */}
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 text-xs font-semibold text-[#4a5070] uppercase tracking-widest">
            Analysis Console
          </span>
        </div>

        {/* Metrics chips */}
        {hasMetrics && (
          <div className="flex items-center gap-3 flex-wrap justify-end">
            <MetricChip label="Δ Brightness" value={`${metrics.changes.brightness_change > 0 ? '+' : ''}${metrics.changes.brightness_change}`} />
            <MetricChip label="Δ Contrast" value={`${metrics.changes.contrast_change_pct > 0 ? '+' : ''}${metrics.changes.contrast_change_pct}%`} />
            <MetricChip label="Δ Entropy" value={`${metrics.changes.entropy_change > 0 ? '+' : ''}${metrics.changes.entropy_change}`} />
            <MetricChip label="Δ Edges" value={`${metrics.changes.edge_strength_change_pct > 0 ? '+' : ''}${metrics.changes.edge_strength_change_pct}%`} />
          </div>
        )}
      </div>

      {/* Log output */}
      <div className="flex-1 overflow-y-auto px-4 py-3 console-font">
        {logs.length === 0 && !loading && (
          <p className="text-[#3b4263] text-xs">
            {'> Waiting for input... Upload an image and select a filter.'}
          </p>
        )}

        {loading && (
          <p className="text-[#febc2e] text-xs animate-pulse">
            {'> Processing image...'}
          </p>
        )}

        {logs.map((line, i) => (
          <LogLine key={i} line={line} index={i} total={logs.length} />
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function LogLine({ line, index, total }) {
  // Color-code different line types
  let color = 'text-[#7b9ef5]';

  if (line.includes('Applying')) color = 'text-[#febc2e]';
  else if (line.includes('Done.')) color = 'text-[#28c840]';
  else if (line.includes('Error') || line.includes('error')) color = 'text-[#ff5f57]';
  else if (line.includes('──')) color = 'text-[#4a5070]';
  else if (line.includes('•')) color = 'text-[#a8e6cf]';
  else if (line.includes('Mean') || line.includes('Std') || line.includes('Entropy') || line.includes('Edge')) {
    color = 'text-[#c8cfe8]';
  }

  return (
    <p className={`text-xs leading-5 whitespace-pre ${color}`}>
      {line}
    </p>
  );
}

function MetricChip({ label, value }) {
  const isPositive = String(value).startsWith('+') && value !== '+0' && value !== '+0.0' && value !== '+0.0%' && value !== '+0.0000';
  const isNegative = String(value).startsWith('-');

  return (
    <div className="flex items-center gap-1 bg-[#1a1f35] border border-[#2a2f45] rounded px-2 py-0.5">
      <span className="text-[10px] text-[#4a5070]">{label}</span>
      <span className={[
        'text-[11px] font-bold console-font',
        isPositive ? 'text-[#28c840]' : isNegative ? 'text-[#ff5f57]' : 'text-[#7b82a8]',
      ].join(' ')}>
        {value}
      </span>
    </div>
  );
}
