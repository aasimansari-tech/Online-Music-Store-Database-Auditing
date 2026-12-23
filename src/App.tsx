import { useState } from 'react';
import {
  Activity,
  Database,
  Disc3,
  Network,
  Terminal,
  Users,
} from 'lucide-react';
import { AcousticCanvas } from './components/AcousticCanvas';
import { ObservatoryView } from './components/ObservatoryView';
import { SchemaTopologyView } from './components/SchemaTopologyView';
import { SqlLabView } from './components/SqlLabView';
import { InsightsView } from './components/InsightsView';

type TabId = 'observatory' | 'schema' | 'sql' | 'insights';

const TABS: Array<{ id: TabId; label: string; icon: typeof Activity }> = [
  { id: 'observatory', label: 'Observatory', icon: Activity },
  { id: 'schema', label: 'Schema & Lineage', icon: Network },
  { id: 'sql', label: 'SQL Studio', icon: Terminal },
  { id: 'insights', label: 'Consumer & Artists', icon: Users },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('observatory');
  const [sqlPresetId, setSqlPresetId] = useState<string | undefined>(undefined);
  const [customSql, setCustomSql] = useState<string | undefined>(undefined);

  const handleOpenSqlLab = (presetId?: string) => {
    setCustomSql(undefined);
    setSqlPresetId(presetId);
    setActiveTab('sql');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCustomSql = (sql: string) => {
    setCustomSql(sql);
    setActiveTab('sql');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#F3EFEA]">
      <div className="noise-overlay" />

      {/* Top Studio Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#070709]/80 backdrop-blur-xl hairline-b">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5A93C]/15 text-[#E5A93C] hairline-all">
              <Disc3 className="h-4 w-4 animate-vinyl" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl tracking-tight text-[#F3EFEA]">
                  SonicLedger
                </span>
                <span className="hidden rounded-full bg-white/[0.05] px-2 py-0.5 font-mono-code text-[10px] text-[#8E8B84] sm:inline-block">
                  PostgreSQL · pgAdmin4
                </span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-full bg-[#0B0B0F] p-1 hairline-all">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
                    active
                      ? 'bg-[#F3EFEA] text-[#070709] font-semibold'
                      : 'text-[#8E8B84] hover:text-[#F3EFEA]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Spatial Hero Banner */}
      <section className="relative overflow-hidden hairline-b">
        <AcousticCanvas />
        <div className="relative mx-auto max-w-7xl px-6 py-12 md:py-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0F]/80 px-3 py-1 font-mono-code text-[11px] text-[#E5A93C] hairline-all backdrop-blur-md">
                <Database className="h-3 w-3" />
                <span>Online Music Store Database Auditing</span>
              </div>

              <h1 className="font-editorial text-4xl leading-[1.05] tracking-tight text-[#F3EFEA] sm:text-5xl md:text-6xl">
                Relational Query Optimization{' '}
                <span className="italic text-[#E5A93C]">&amp; Consumer Insights</span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-[#8E8B84] md:text-base">
                An interactive relational observatory auditing a normalized 3NF
                digital music retail schema across customer billing, media
                catalog hierarchies, and curated playlist attribution.
              </p>
            </div>

            {/* Live Schema Telemetry Pill */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl bg-[#0B0B0F]/85 px-5 py-4 backdrop-blur-md hairline-all font-mono-code text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#8E8B84]">
                  Schema
                </div>
                <div className="mt-0.5 text-[#F3EFEA]">10 Tables · 3NF</div>
              </div>
              <div className="hairline-r" />
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#8E8B84]">
                  Indexes
                </div>
                <div className="mt-0.5 text-[#34D399]">8 B-Tree Active</div>
              </div>
              <div className="hairline-r" />
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#8E8B84]">
                  Safety
                </div>
                <div className="mt-0.5 text-[#E5A93C]">0 Cartesian Joins</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Workspace */}
      <main className="mx-auto max-w-7xl px-6 py-10 md:py-12">
        {activeTab === 'observatory' && (
          <ObservatoryView onOpenSqlLab={handleOpenSqlLab} />
        )}
        {activeTab === 'schema' && (
          <SchemaTopologyView onOpenCustomSql={handleOpenCustomSql} />
        )}
        {activeTab === 'sql' && (
          <SqlLabView
            initialPresetId={sqlPresetId}
            initialCustomSql={customSql}
          />
        )}
        {activeTab === 'insights' && <InsightsView />}
      </main>

      {/* Architectural Footer */}
      <footer className="hairline-t bg-[#070709]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-6 font-mono-code text-[11px] text-[#8E8B84] sm:flex-row sm:items-center">
          <div>
            SonicLedger · Online Music Store Database Auditing (PostgreSQL &amp;
            pgAdmin4)
          </div>
          <div className="flex items-center gap-4">
            <span>SQL Pipelines: sql/01..04</span>
            <span className="text-[#E5A93C]">3NF Normalized</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
