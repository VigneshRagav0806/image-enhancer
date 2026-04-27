import { useState, useCallback } from 'react';
import FilterPanel from './components/FilterPanel';
import UploadPanel from './components/UploadPanel';
import ImageViewer from './components/ImageViewer';
import AnalysisConsole from './components/AnalysisConsole';
import { uploadImage, applyFilter } from './api';

export default function App() {
  // Image state
  const [imageFile, setImageFile] = useState(null);
  const [originalSrc, setOriginalSrc] = useState(null);
  const [processedSrc, setProcessedSrc] = useState(null);
  const [metadata, setMetadata] = useState(null);

  // Filter state
  const [selectedFilter, setSelectedFilter] = useState(null);

  // Processing state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Analysis state
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState(null);

  // ── Upload handler ──────────────────────────────────────────────────────────
  const handleFileSelected = useCallback(async (file) => {
    setError(null);
    setLoading(true);
    setProcessedSrc(null);
    setSelectedFilter(null);
    setLogs([]);
    setMetrics(null);

    try {
      const data = await uploadImage(file);
      setImageFile(file);
      setOriginalSrc(data.image_b64);
      setMetadata({
        filename: data.filename,
        width: data.width,
        height: data.height,
        channels: data.channels,
        file_size: data.file_size,
      });
      setLogs([
        `> Image loaded: ${data.filename}`,
        `> Resolution: ${data.width} × ${data.height}  |  Size: ${data.file_size}`,
        `> Ready. Select a filter to begin processing.`,
      ]);
    } catch (err) {
      setError(err.message);
      setLogs([`> ERROR: ${err.message}`]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Filter handler ──────────────────────────────────────────────────────────
  const handleFilterSelect = useCallback(async (filterId) => {
    if (!imageFile || loading) return;

    setSelectedFilter(filterId);
    setError(null);
    setLoading(true);
    setProcessedSrc(null);
    setLogs((prev) => [
      ...prev,
      '',
      `> ─────────────────────────────────────`,
    ]);

    try {
      const data = await applyFilter(imageFile, filterId);
      setProcessedSrc(data.processed_b64);
      setMetrics({
        input: data.input_metrics,
        output: data.output_metrics,
        changes: data.changes,
        insights: data.insights,
      });
      setLogs((prev) => [...prev, ...data.logs]);
    } catch (err) {
      setError(err.message);
      setLogs((prev) => [...prev, `> ERROR: ${err.message}`]);
    } finally {
      setLoading(false);
    }
  }, [imageFile, loading]);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="h-screen w-screen flex flex-col bg-[#0f1117] text-white overflow-hidden">

      {/* ── Top bar ── */}
      <header className="flex items-center justify-between px-6 py-3 bg-[#141824] border-b border-[#2a2f45] flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <div className="w-8 h-8 rounded-lg bg-[#3b5bdb] flex items-center justify-center shadow-lg shadow-[#3b5bdb]/40">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.798-1.414 2.798H4.213c-1.444 0-2.414-1.798-1.414-2.798L4.2 15.3" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">ImageEnhancer</h1>
            <p className="text-[10px] text-[#4a5070] leading-none mt-0.5">OpenCV · Flask · React</p>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-[#ff5f57] bg-[#ff5f57]/10 border border-[#ff5f57]/30 px-3 py-1 rounded-full">
              {error}
            </span>
          )}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#febc2e]">
              <div className="w-3 h-3 border border-[#febc2e] border-t-transparent rounded-full animate-spin" />
              Processing
            </div>
          )}
          {!loading && !error && imageFile && (
            <span className="text-xs text-[#28c840] bg-[#28c840]/10 border border-[#28c840]/30 px-3 py-1 rounded-full">
              Ready
            </span>
          )}
        </div>
      </header>

      {/* ── Main area (top section) ── */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Filter panel */}
        <FilterPanel
          selected={selectedFilter}
          onSelect={handleFilterSelect}
          disabled={!imageFile}
          loading={loading}
        />

        {/* Center: Image viewer */}
        <ImageViewer
          originalSrc={originalSrc}
          processedSrc={processedSrc}
          loading={loading}
          selectedFilter={selectedFilter}
        />

        {/* Right: Upload panel */}
        <UploadPanel
          metadata={metadata}
          onFileSelected={handleFileSelected}
          loading={loading}
        />
      </div>

      {/* ── Bottom: Analysis console ── */}
      <AnalysisConsole
        logs={logs}
        metrics={metrics}
        loading={loading}
      />
    </div>
  );
}
