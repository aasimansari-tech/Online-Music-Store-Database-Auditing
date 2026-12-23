import { useState } from 'react';
import { ArrowUpRight, Disc3, Globe2, Sparkles, TrendingUp } from 'lucide-react';
import {
  COUNTRY_REVENUE,
  GENRE_REVENUE,
  type CountryMetric,
  type GenreMetric,
} from '../data/musicStoreData';

interface ObservatoryViewProps {
  onOpenSqlLab: (presetId?: string) => void;
}

export function ObservatoryView({ onOpenSqlLab }: ObservatoryViewProps) {
  const [selectedGenre, setSelectedGenre] = useState<GenreMetric>(GENRE_REVENUE[0]);
  const [selectedCountry, setSelectedCountry] = useState<CountryMetric>(COUNTRY_REVENUE[0]);

  const topGenres = GENRE_REVENUE.slice(0, 7);

  return (
    <div className="animate-fade-up space-y-12">
      {/* Editorial KPI Strip — hairline separated, zero generic card boxes */}
      <section className="grid grid-cols-2 gap-y-6 hairline-b pb-8 md:grid-cols-4 md:gap-0">
        <div className="pr-6 md:hairline-r">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#8E8B84]">
            <span>Audited Store Revenue</span>
          </div>
          <div className="mt-2 font-editorial text-4xl tracking-tight text-[#F3EFEA] md:text-5xl tabular-nums">
            $2,328.60
          </div>
          <p className="mt-1.5 font-mono-code text-[11px] text-[#34D399]">
            412 invoices · 2,240 line items
          </p>
        </div>

        <div className="px-0 md:px-6 md:hairline-r">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#8E8B84]">
            Leading Genre Share
          </div>
          <div className="mt-2 font-editorial text-4xl tracking-tight text-[#E5A93C] md:text-5xl tabular-nums">
            35.5%
          </div>
          <p className="mt-1.5 font-mono-code text-[11px] text-[#8E8B84]">
            Rock ($826.65 · 835 units)
          </p>
        </div>

        <div className="pr-6 md:px-6 md:hairline-r">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#8E8B84]">
            Top Market Region
          </div>
          <div className="mt-2 font-editorial text-4xl tracking-tight text-[#F3EFEA] md:text-5xl tabular-nums">
            USA · 22.5%
          </div>
          <p className="mt-1.5 font-mono-code text-[11px] text-[#8E8B84]">
            $523.06 across 13 patrons
          </p>
        </div>

        <div className="md:pl-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#8E8B84]">
            Query Engine Audit
          </div>
          <div className="mt-2 font-editorial text-4xl tracking-tight text-[#34D399] md:text-5xl tabular-nums">
            1.42 ms
          </div>
          <p className="mt-1.5 font-mono-code text-[11px] text-[#8E8B84]">
            13.2x faster · 0 Cartesian joins
          </p>
        </div>
      </section>

      {/* Asymmetric Split: Left = Spatial Market Dot-Map, Right = Concentric Vinyl Genre Spectrum */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Geographic Revenue Matrix */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                01 · Market Penetration
              </span>
              <h2 className="mt-1 font-editorial text-3xl text-[#F3EFEA]">
                Geographic Revenue Telemetry
              </h2>
            </div>
            <button
              onClick={() => onOpenSqlLab('geo-revenue')}
              className="group inline-flex items-center gap-1.5 font-mono-code text-xs text-[#8E8B84] transition hover:text-[#E5A93C]"
            >
              <span>Inspect Geo SQL</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Custom Spatial Dot-Matrix Map */}
          <div className="relative overflow-hidden rounded-xl hairline-all bg-[#0B0B0F] p-5">
            <div className="mb-3 flex items-center justify-between text-xs text-[#8E8B84]">
              <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px]">
                <Globe2 className="h-3.5 w-3.5 text-[#E5A93C]" />
                Interactive Billing Regions (Click node to isolate city)
              </span>
              <span className="font-mono-code text-[11px] text-[#F3EFEA]">
                Active: {selectedCountry.country}
              </span>
            </div>

            <div className="relative h-[260px] w-full overflow-hidden rounded-lg bg-[#070709] hairline-all">
              {/* Subtle coordinate grid */}
              <svg
                viewBox="0 0 100 85"
                className="h-full w-full"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <pattern
                    id="dotGrid"
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="1" cy="1" r="0.22" fill="rgba(243,239,234,0.12)" />
                  </pattern>
                </defs>
                <rect width="100" height="85" fill="url(#dotGrid)" />

                {/* Subtle World Continent Silhouettes */}
                <g fill="rgba(243,239,234,0.045)" stroke="rgba(243,239,234,0.12)" strokeWidth="0.25">
                  {/* North America */}
                  <path d="M 8 16 L 26 14 L 34 22 L 29 34 L 24 44 L 18 44 L 13 33 L 9 23 Z" />
                  {/* South America */}
                  <path d="M 25 49 L 35 51 L 40 61 L 34 77 L 28 79 L 24 63 Z" />
                  {/* Europe */}
                  <path d="M 42 20 L 56 18 L 60 28 L 55 37 L 43 39 L 41 29 Z" />
                  {/* Africa */}
                  <path d="M 43 42 L 58 42 L 62 54 L 55 72 L 47 70 L 42 53 Z" />
                  {/* Asia */}
                  <path d="M 59 17 L 86 19 L 91 34 L 82 49 L 70 53 L 61 42 Z" />
                  {/* Australia */}
                  <path d="M 76 63 L 88 64 L 90 76 L 78 77 Z" />
                </g>

                {/* Connection arcs from USA hub to selected market */}
                {selectedCountry.code !== 'US' && (
                  <path
                    d={`M 22 40 Q ${(22 + selectedCountry.mapX) / 2} ${Math.min(40, selectedCountry.mapY) - 12} ${selectedCountry.mapX} ${selectedCountry.mapY}`}
                    fill="none"
                    stroke="rgba(229, 169, 60, 0.45)"
                    strokeWidth="0.4"
                    strokeDasharray="1.5 1.2"
                  />
                )}

                {/* Market Nodes */}
                {COUNTRY_REVENUE.map((c) => {
                  const isActive = c.code === selectedCountry.code;
                  return (
                    <g
                      key={c.code}
                      className="cursor-pointer"
                      onClick={() => setSelectedCountry(c)}
                    >
                      {isActive && (
                        <circle
                          cx={c.mapX}
                          cy={c.mapY}
                          r={6.2}
                          fill="rgba(229, 169, 60, 0.14)"
                          stroke="rgba(229, 169, 60, 0.45)"
                          strokeWidth="0.3"
                        />
                      )}
                      <circle
                        cx={c.mapX}
                        cy={c.mapY}
                        r={Math.max(1.5, Math.sqrt(c.revenue) * 0.14)}
                        fill={isActive ? '#E5A93C' : '#F3EFEA'}
                        fillOpacity={isActive ? 1 : 0.55}
                        className="transition-all duration-300 hover:fill-[#E5A93C]"
                      />
                      <text
                        x={c.mapX + 2.4}
                        y={c.mapY + 0.9}
                        fontSize="2.5"
                        fill={isActive ? '#E5A93C' : 'rgba(243,239,234,0.55)'}
                        className="font-mono-code select-none"
                      >
                        {c.code}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Floating Selected Market Readout */}
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0B0B0F]/90 px-4 py-2.5 backdrop-blur-md hairline-all">
                <div>
                  <div className="text-xs font-semibold text-[#F3EFEA]">
                    {selectedCountry.country}{' '}
                    <span className="font-mono-code text-[11px] font-normal text-[#8E8B84]">
                      · Top City: {selectedCountry.topCity} (${selectedCountry.topCityRevenue.toFixed(2)})
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono-code text-[11px] text-[#8E8B84]">
                    {selectedCountry.customers} patrons · {selectedCountry.invoices} invoices · Dominant:{' '}
                    <span className="text-[#E5A93C]">{selectedCountry.topGenre}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-code text-base font-semibold text-[#E5A93C] tabular-nums">
                    ${selectedCountry.revenue.toFixed(2)}
                  </div>
                  <div className="font-mono-code text-[10px] text-[#8E8B84]">
                    Avg Order ${selectedCountry.avgOrder.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Horizontal Market Rank Strip */}
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-5">
              {COUNTRY_REVENUE.slice(0, 5).map((c) => {
                const active = c.code === selectedCountry.code;
                return (
                  <button
                    key={c.code}
                    onClick={() => setSelectedCountry(c)}
                    className={`text-left transition py-1.5 hairline-b ${
                      active
                        ? 'border-[#E5A93C] text-[#F3EFEA]'
                        : 'text-[#8E8B84] hover:text-[#F3EFEA]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono-code text-[11px]">
                      <span>{c.code}</span>
                      <span className={active ? 'text-[#E5A93C]' : ''}>
                        ${c.revenue.toFixed(0)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Concentric Vinyl Genre Spectrum */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
                02 · Demand Profiling
              </span>
              <h2 className="mt-1 font-editorial text-3xl text-[#F3EFEA]">
                Vinyl Genre Spectrum
              </h2>
            </div>
            <button
              onClick={() => onOpenSqlLab('genre-revenue')}
              className="group inline-flex items-center gap-1.5 font-mono-code text-xs text-[#8E8B84] transition hover:text-[#E5A93C]"
            >
              <span>Run Genre Pipeline</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          <div className="rounded-xl hairline-all bg-[#0B0B0F] p-5">
            {/* Concentric Vinyl Rings */}
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
                <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
                  {topGenres.map((g, idx) => {
                    const radius = 84 - idx * 9.5;
                    const circumference = 2 * Math.PI * radius;
                    const arcLen = Math.max(
                      circumference * (g.sharePct / 45),
                      circumference * 0.08
                    );
                    const isSelected = g.genre === selectedGenre.genre;
                    return (
                      <g
                        key={g.genre}
                        className="cursor-pointer"
                        onClick={() => setSelectedGenre(g)}
                      >
                        <circle
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke="rgba(243,239,234,0.06)"
                          strokeWidth="5.5"
                        />
                        <circle
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke={g.accent}
                          strokeOpacity={isSelected ? 1 : 0.48}
                          strokeWidth={isSelected ? 6.5 : 5}
                          strokeDasharray={`${arcLen} ${circumference}`}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                        />
                      </g>
                    );
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <Disc3 className="h-4 w-4 text-[#E5A93C] animate-vinyl" />
                  <span className="mt-1 font-mono-code text-[10px] uppercase tracking-widest text-[#8E8B84]">
                    {selectedGenre.sharePct}%
                  </span>
                </div>
              </div>

              {/* Active Genre Formula Breakdown */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider"
                    style={{ color: selectedGenre.accent }}
                  >
                    <Sparkles className="h-3 w-3" />
                    Selected Genre
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[#34D399]">
                    <TrendingUp className="h-3 w-3" />+{selectedGenre.yoyDelta}%
                  </span>
                </div>

                <div>
                  <h3 className="font-editorial text-3xl text-[#F3EFEA]">
                    {selectedGenre.genre}
                  </h3>
                  <p className="font-mono-code text-xl font-semibold text-[#E5A93C] tabular-nums">
                    ${selectedGenre.revenue.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-lg bg-[#070709] p-2.5 font-mono-code text-[11px] text-[#8E8B84] hairline-all">
                  <div>Σ (Unit Price × Quantity)</div>
                  <div className="mt-1 text-[#F3EFEA]">
                    ${selectedGenre.avgUnitPrice.toFixed(2)} × {selectedGenre.unitsSold} units
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Genre Selector List */}
            <div className="mt-5 space-y-1.5 hairline-t pt-4">
              {topGenres.map((g) => {
                const active = g.genre === selectedGenre.genre;
                return (
                  <button
                    key={g.genre}
                    onClick={() => setSelectedGenre(g)}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left transition ${
                      active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: g.accent }}
                      />
                      <span className="text-xs font-medium text-[#F3EFEA]">
                        {g.genre}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 font-mono-code text-xs tabular-nums">
                      <span className="text-[#8E8B84]">{g.unitsSold} tracks</span>
                      <span className={active ? 'text-[#E5A93C]' : 'text-[#F3EFEA]'}>
                        ${g.revenue.toFixed(2)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
