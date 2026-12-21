import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Gauge,
  Play,
  Terminal,
  Zap,
} from 'lucide-react';
import { SQL_PRESETS, type SqlPreset } from '../data/musicStoreData';

interface SqlLabViewProps {
  initialPresetId?: string;
}

export function SqlLabView({ initialPresetId }: SqlLabViewProps) {
  const [selectedPreset, setSelectedPreset] = useState<SqlPreset>(() => {
    return (
      SQL_PRESETS.find((p) => p.id === initialPresetId) ?? SQL_PRESETS[0]
    );
  });
  const [sqlText, setSqlText] = useState(selectedPreset.sql);
  const [useIndexes, setUseIndexes] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [lastRunMs, setLastRunMs] = useState<number>(selectedPreset.indexedMs);

  useEffect(() => {
    if (initialPresetId) {
      const found = SQL_PRESETS.find((p) => p.id === initialPresetId);
      if (found) {
        setSelectedPreset(found);
        setSqlText(found.sql);
        setLastRunMs(useIndexes ? found.indexedMs : found.unindexedMs);
      }
    }
  }, [initialPresetId, useIndexes]);

  const handleSelectPreset = (preset: SqlPreset) => {
    setSelectedPreset(preset);
    setSqlText(preset.sql);
    setLastRunMs(useIndexes ? preset.indexedMs : preset.unindexedMs);
  };

  const handleRunQuery = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setLastRunMs(
        useIndexes ? selectedPreset.indexedMs : selectedPreset.unindexedMs
      );
    }, 260);
  };

  const handleExportCsv = () => {
    const headers = selectedPreset.columns.join(',');
    const lines = selectedPreset.rows.map((row) =>
      selectedPreset.columns.map((col) => `"${row[col]}"`).join(',')
    );
    const csv = [headers, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedPreset.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const speedup = (
    selectedPreset.unindexedMs / selectedPreset.indexedMs
  ).toFixed(1);

  return (
    <div className="animate-fade-up space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            PostgreSQL / pgAdmin4 Query Studio
          </span>
          <h2 className="mt-1 font-editorial text-3xl text-[#F3EFEA] md:text-4xl">
            SQL Pipeline & Execution Plan Auditor
          </h2>
          <p className="mt-1 text-sm text-[#8E8B84]">
            Inspect normalized multi-table joins, toggle B-Tree indexing, and audit{' '}
            <code className="font-mono-code text-xs text-[#F3EFEA]">EXPLAIN ANALYZE</code>{' '}
            cost trees.
          </p>
        </div>

        {/* Index Toggle */}
        <div className="flex items-center gap-2 rounded-full bg-[#0B0B0F] p-1 hairline-all">
          <button
            onClick={() => {
              setUseIndexes(true);
              setLastRunMs(selectedPreset.indexedMs);
            }}
            className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
              useIndexes
                ? 'bg-[#34D399] text-[#070709] font-semibold'
                : 'text-[#8E8B84] hover:text-[#F3EFEA]'
            }`}
          >
            B-Tree Indexed ({selectedPreset.indexedMs} ms)
          </button>
          <button
            onClick={() => {
              setUseIndexes(false);
              setLastRunMs(selectedPreset.unindexedMs);
            }}
            className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
              !useIndexes
                ? 'bg-[#D97736] text-[#070709] font-semibold'
                : 'text-[#8E8B84] hover:text-[#F3EFEA]'
            }`}
          >
            Unindexed Seq Scan ({selectedPreset.unindexedMs} ms)
          </button>
        </div>
      </div>

      {/* Preset Selector Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SQL_PRESETS.map((preset) => {
          const active = preset.id === selectedPreset.id;
          return (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className={`rounded-xl p-4 text-left transition hairline-all ${
                active
                  ? 'bg-[#121218] border-[#E5A93C]'
                  : 'bg-[#0B0B0F] hover:bg-[#101015]'
              }`}
            >
              <div className="font-mono-code text-[10px] uppercase tracking-widest text-[#E5A93C]">
                {preset.category}
              </div>
              <div className="mt-1.5 text-sm font-semibold text-[#F3EFEA] leading-snug">
                {preset.title}
              </div>
              <div className="mt-2 font-mono-code text-[11px] text-[#8E8B84]">
                {preset.indexedMs} ms indexed
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Studio Split: Editor + Explain Plan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SQL Editor */}
        <div className="lg:col-span-7 rounded-xl hairline-all bg-[#0B0B0F] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 hairline-b bg-[#0D0D12]">
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#8E8B84]">
              <Terminal className="h-3.5 w-3.5 text-[#E5A93C]" />
              <span>{selectedPreset.id}.sql</span>
              <span className="inline-flex items-center gap-1 rounded bg-[#34D399]/10 px-2 py-0.5 text-[10px] text-[#34D399]">
                <CheckCircle2 className="h-3 w-3" />
                Cartesian-Free
              </span>
            </div>
            <button
              onClick={handleRunQuery}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3.5 py-1.5 font-mono-code text-xs font-semibold text-[#070709] transition hover:bg-[#f0b94f]"
            >
              <Play className="h-3 w-3 fill-current" />
              {isRunning ? 'Executing...' : 'Run Query'}
            </button>
          </div>

          <textarea
            value={sqlText}
            onChange={(e) => setSqlText(e.target.value)}
            spellCheck={false}
            rows={12}
            className="w-full flex-1 resize-none bg-[#070709] p-4 font-mono-code text-xs leading-relaxed text-[#F3EFEA] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 hairline-t bg-[#0D0D12] font-mono-code text-[11px] text-[#8E8B84]">
            <span>{selectedPreset.summary}</span>
            <span className="text-[#34D399]">{speedup}x index speedup</span>
          </div>
        </div>

        {/* EXPLAIN ANALYZE Cost Tree */}
        <div className="lg:col-span-5 rounded-xl hairline-all bg-[#0B0B0F] p-5 space-y-4">
          <div className="flex items-center justify-between hairline-b pb-3">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-[#E5A93C]" />
              <h3 className="font-mono-code text-xs uppercase tracking-wider text-[#F3EFEA]">
                EXPLAIN (ANALYZE, BUFFERS)
              </h3>
            </div>
            <span
              className={`font-mono-code text-xs font-semibold tabular-nums ${
                useIndexes ? 'text-[#34D399]' : 'text-[#D97736]'
              }`}
            >
              {lastRunMs.toFixed(2)} ms
            </span>
          </div>

          <div className="space-y-3">
            {selectedPreset.explainPlan.map((node, i) => (
              <div
                key={node.step + i}
                style={{ marginLeft: `${i * 10}px` }}
                className="rounded-lg bg-[#070709] p-3 hairline-all"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-semibold text-[#F3EFEA]">
                    <Zap
                      className={`h-3 w-3 ${
                        node.usesIndex && useIndexes
                          ? 'text-[#34D399]'
                          : 'text-[#E5A93C]'
                      }`}
                    />
                    {!useIndexes && node.step === 'Index Scan'
                      ? 'Seq Scan (Unindexed)'
                      : node.step}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#8E8B84] tabular-nums">
                    rows={node.rows}
                  </span>
                </div>
                <p className="mt-1 font-mono-code text-[11px] text-[#8E8B84]">
                  {node.detail}
                </p>
                <div className="mt-1.5 flex items-center justify-between font-mono-code text-[10px] text-[#8E8B84]">
                  <span>cost={node.cost}</span>
                  <span>
                    actual=
                    {(useIndexes ? node.timeMs : node.timeMs * 9.5).toFixed(2)}{' '}
                    ms
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Query Result Table */}
      <div className="rounded-xl hairline-all bg-[#0B0B0F] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 hairline-b">
          <div className="font-mono-code text-xs text-[#F3EFEA]">
            Query Result{' '}
            <span className="text-[#8E8B84]">
              ({selectedPreset.rows.length} rows returned in {lastRunMs.toFixed(2)} ms)
            </span>
          </div>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono-code text-[11px] text-[#8E8B84] hairline-all transition hover:text-[#F3EFEA]"
          >
            <Download className="h-3 w-3" />
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono-code text-xs">
            <thead className="bg-[#070709] text-[11px] uppercase tracking-wider text-[#8E8B84] hairline-b">
              <tr>
                {selectedPreset.columns.map((col) => (
                  <th key={col} className="px-5 py-3 font-medium">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {selectedPreset.rows.map((row, idx) => (
                <tr key={idx} className="transition hover:bg-white/[0.02]">
                  {selectedPreset.columns.map((col) => (
                    <td
                      key={col}
                      className="px-5 py-3 text-[#F3EFEA] tabular-nums"
                    >
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
