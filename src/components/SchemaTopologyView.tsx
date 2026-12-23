import { useMemo, useState } from 'react';
import { ArrowUpRight, Database, GitBranch, KeyRound, Layers, ShieldCheck } from 'lucide-react';
import {
  SCHEMA_EDGES,
  SCHEMA_TABLES,
  type SchemaTable,
  type SiloId,
} from '../data/musicStoreData';

const SILO_META: Record<SiloId | 'all', { label: string; color: string; desc: string }> = {
  all: {
    label: 'All 3NF Silos',
    color: '#F3EFEA',
    desc: 'Complete 10-table normalized relational topology with 8 B-Tree foreign-key indexes.',
  },
  billing: {
    label: 'Customer & Billing Ingestion',
    color: '#E5A93C',
    desc: 'Captures user demographics and links them to transaction headers (Invoice) and line items.',
  },
  catalog: {
    label: 'Media Catalog Layer',
    color: '#34D399',
    desc: 'Tracks the music catalog hierarchy: Tracks → Albums → Artists, Genres, and Media Types.',
  },
  curated: {
    label: 'Curated Content Layer',
    color: '#A78BFA',
    desc: 'Resolves M:N playlist curation via cross-referenced Playlist and PlaylistTrack indexes.',
  },
};

interface SchemaTopologyViewProps {
  onOpenCustomSql?: (sql: string) => void;
}

export function SchemaTopologyView({ onOpenCustomSql }: SchemaTopologyViewProps) {
  const [activeSilo, setActiveSilo] = useState<SiloId | 'all'>('all');
  const [selectedTable, setSelectedTable] = useState<SchemaTable>(SCHEMA_TABLES[2]);

  const connectedIds = useMemo(() => {
    const set = new Set<string>([selectedTable.id]);
    SCHEMA_EDGES.forEach((e) => {
      if (e.from === selectedTable.id) set.add(e.to);
      if (e.to === selectedTable.id) set.add(e.from);
    });
    return set;
  }, [selectedTable]);

  const tableMap = useMemo(() => {
    const map = new Map<string, SchemaTable>();
    SCHEMA_TABLES.forEach((t) => map.set(t.id, t));
    return map;
  }, []);

  return (
    <div className="animate-fade-up space-y-8">
      {/* Header + Silo Filter */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
            Database Architecture & Entity Relations
          </span>
          <h2 className="mt-1 font-editorial text-3xl text-[#F3EFEA] md:text-4xl">
            3NF Relational Topology & Join Lineage
          </h2>
          <p className="mt-1 text-sm text-[#8E8B84]">
            {SILO_META[activeSilo].desc}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'billing', 'catalog', 'curated'] as const).map((silo) => {
            const active = activeSilo === silo;
            return (
              <button
                key={silo}
                onClick={() => setActiveSilo(silo)}
                className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition hairline-all ${
                  active
                    ? 'bg-[#F3EFEA] text-[#070709] font-semibold'
                    : 'bg-[#0B0B0F] text-[#8E8B84] hover:text-[#F3EFEA]'
                }`}
              >
                {SILO_META[silo].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Interactive SVG Topology Canvas + Table Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Canvas */}
        <div className="lg:col-span-8 rounded-xl hairline-all bg-[#0B0B0F] p-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-2 font-mono-code text-[11px] text-[#8E8B84]">
              <GitBranch className="h-3.5 w-3.5 text-[#E5A93C]" />
              Click any table node to trace foreign-key edges and B-Tree indexes
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-[#34D399]">
              <ShieldCheck className="h-3.5 w-3.5" />
              0 Cartesian Paths
            </span>
          </div>

          <div className="relative w-full overflow-x-auto rounded-lg bg-[#070709] hairline-all">
            <svg viewBox="0 0 1160 470" className="min-w-[780px] w-full h-auto">
              <defs>
                <pattern
                  id="schemaGrid"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="rgba(243,239,234,0.04)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="1160" height="470" fill="url(#schemaGrid)" />

              {/* Edges */}
              {SCHEMA_EDGES.map((edge) => {
                const fromT = tableMap.get(edge.from);
                const toT = tableMap.get(edge.to);
                if (!fromT || !toT) return null;

                const x1 = fromT.x + 82;
                const y1 = fromT.y + 34;
                const x2 = toT.x + 82;
                const y2 = toT.y + 34;
                const midX = (x1 + x2) / 2;

                const isHighlighted =
                  edge.from === selectedTable.id || edge.to === selectedTable.id;
                const siloMatches =
                  activeSilo === 'all' ||
                  fromT.silo === activeSilo ||
                  toT.silo === activeSilo;

                return (
                  <g key={`${edge.from}-${edge.to}`}>
                    <path
                      d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={
                        isHighlighted
                          ? '#E5A93C'
                          : siloMatches
                            ? 'rgba(243,239,234,0.22)'
                            : 'rgba(243,239,234,0.06)'
                      }
                      strokeWidth={isHighlighted ? 2.2 : 1.2}
                      strokeDasharray={edge.cardinality === 'M:N' ? '5 4' : undefined}
                    />
                    {isHighlighted && (
                      <g transform={`translate(${midX - 24}, ${(y1 + y2) / 2 - 10})`}>
                        <rect
                          width="48"
                          height="18"
                          rx="4"
                          fill="#0B0B0F"
                          stroke="#E5A93C"
                          strokeWidth="1"
                        />
                        <text
                          x="24"
                          y="12"
                          textAnchor="middle"
                          fontSize="9"
                          fill="#E5A93C"
                          className="font-mono-code"
                        >
                          {edge.cardinality}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Table Nodes */}
              {SCHEMA_TABLES.map((t) => {
                const isSelected = t.id === selectedTable.id;
                const isNeighbor = connectedIds.has(t.id);
                const siloDimmed = activeSilo !== 'all' && t.silo !== activeSilo;
                const siloColor = SILO_META[t.silo].color;

                return (
                  <g
                    key={t.id}
                    transform={`translate(${t.x}, ${t.y})`}
                    onClick={() => setSelectedTable(t)}
                    className="cursor-pointer"
                    opacity={siloDimmed ? 0.28 : 1}
                  >
                    <rect
                      width="164"
                      height="68"
                      rx="10"
                      fill={isSelected ? '#14141B' : '#0D0D12'}
                      stroke={
                        isSelected
                          ? '#E5A93C'
                          : isNeighbor
                            ? 'rgba(229,169,60,0.45)'
                            : 'rgba(243,239,234,0.14)'
                      }
                      strokeWidth={isSelected ? 2 : 1}
                    />
                    <rect
                      x="0"
                      y="0"
                      width="4"
                      height="68"
                      rx="2"
                      fill={siloColor}
                    />
                    <text
                      x="14"
                      y="26"
                      fontSize="13"
                      fontWeight="600"
                      fill="#F3EFEA"
                      className="font-mono-code"
                    >
                      {t.name}
                    </text>
                    <text
                      x="14"
                      y="45"
                      fontSize="10"
                      fill="#8E8B84"
                      className="font-mono-code"
                    >
                      {t.rows.toLocaleString()} rows · {t.columns.length} cols
                    </text>
                    <text
                      x="14"
                      y="59"
                      fontSize="9"
                      fill={siloColor}
                      className="font-mono-code uppercase"
                    >
                      {t.silo}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Table Inspector */}
        <div className="lg:col-span-4 rounded-xl hairline-all bg-[#0B0B0F] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2 hairline-b pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#E5A93C]" />
                  <h3 className="font-mono-code text-lg font-semibold text-[#F3EFEA]">
                    {selectedTable.name}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#8E8B84]">
                  {selectedTable.description}
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-white/[0.05] px-2 py-1 font-mono-code text-[11px] text-[#E5A93C] tabular-nums">
                {selectedTable.rows.toLocaleString()} rows
              </span>
            </div>

            {/* Columns */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-[#8E8B84]">
                <Layers className="h-3.5 w-3.5" />
                Schema Columns
              </div>
              <div className="space-y-1.5">
                {selectedTable.columns.map((col) => (
                  <div
                    key={col.name}
                    className="flex items-center justify-between rounded-md bg-[#070709] px-3 py-1.5 font-mono-code text-xs hairline-all"
                  >
                    <div className="flex items-center gap-2">
                      {col.key && (
                        <span
                          className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            col.key.includes('PK')
                              ? 'bg-[#E5A93C]/20 text-[#E5A93C]'
                              : 'bg-[#34D399]/15 text-[#34D399]'
                          }`}
                        >
                          <KeyRound className="h-2.5 w-2.5" />
                          {col.key}
                        </span>
                      )}
                      <span className="text-[#F3EFEA]">{col.name}</span>
                    </div>
                    <span className="text-[11px] text-[#8E8B84]">
                      {col.ref ? `→ ${col.ref}` : col.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Indexes */}
            <div>
              <div className="mb-2 font-mono-code text-[11px] uppercase tracking-wider text-[#8E8B84]">
                Active PostgreSQL Indexes
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedTable.indexes.map((idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-[#34D399]/10 px-2 py-1 font-mono-code text-[11px] text-[#34D399] hairline-all"
                  >
                    {idx}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg bg-[#070709] p-3 font-mono-code text-[11px] text-[#8E8B84] hairline-all">
              <span className="text-[#E5A93C]">Silo:</span> {selectedTable.siloLabel}
            </div>
            {onOpenCustomSql && (
              <button
                onClick={() => {
                  const fkCol = selectedTable.columns.find((c) => c.ref);
                  const joinSql = fkCol
                    ? `SELECT t1.*, t2.*\nFROM ${selectedTable.name} t1\nJOIN ${fkCol.ref} t2 ON t1.${fkCol.name} = t2.${fkCol.name}\nLIMIT 10;`
                    : `SELECT *\nFROM ${selectedTable.name}\nLIMIT 10;`;
                  onOpenCustomSql(joinSql);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 font-mono-code text-xs font-semibold text-[#070709] transition hover:bg-[#f0b94f]"
              >
                <span>Generate JOIN &amp; Run in SQL Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
