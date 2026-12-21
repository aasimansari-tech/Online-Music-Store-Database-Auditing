import { useState } from 'react';
import { Award, Crown, ListMusic, Users } from 'lucide-react';
import {
  ARTIST_TIERS,
  PLAYLIST_METRICS,
  VIP_CUSTOMERS,
  type CustomerPatron,
} from '../data/musicStoreData';

export function InsightsView() {
  const [tierFilter, setTierFilter] = useState<'All' | CustomerPatron['tier']>('All');

  const filteredPatrons =
    tierFilter === 'All'
      ? VIP_CUSTOMERS
      : VIP_CUSTOMERS.filter((p) => p.tier === tierFilter);

  return (
    <div className="animate-fade-up space-y-10">
      {/* Section Header */}
      <div>
        <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-[#E5A93C]">
          Consumer Behavior & Merchandising Strategy
        </span>
        <h2 className="mt-1 font-editorial text-3xl text-[#F3EFEA] md:text-4xl">
          CLV Patron Ledger & Artist Performance Tiering
        </h2>
      </div>

      {/* Split: VIP Patron Ledger + Artist Performance Tiering */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Customer Value Lifetime Profile */}
        <div className="lg:col-span-6 rounded-xl hairline-all bg-[#0B0B0F] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 hairline-b pb-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E5A93C]" />
              <h3 className="font-editorial text-2xl text-[#F3EFEA]">
                Customer Lifetime Value (CLV)
              </h3>
            </div>
            <div className="flex flex-wrap gap-1">
              {(['All', 'Obsidian VIP', 'Gold Patron', 'Core Listener'] as const).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setTierFilter(t)}
                    className={`rounded-full px-2.5 py-1 font-mono-code text-[10px] transition ${
                      tierFilter === t
                        ? 'bg-[#E5A93C] text-[#070709] font-semibold'
                        : 'bg-[#070709] text-[#8E8B84] hover:text-[#F3EFEA] hairline-all'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-2">
            {filteredPatrons.map((patron, idx) => (
              <div
                key={patron.id}
                className="flex items-center justify-between rounded-lg bg-[#070709] px-4 py-3 hairline-all transition hover:border-[#E5A93C]/40"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-code text-xs text-[#8E8B84] w-5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#F3EFEA]">
                        {patron.name}
                      </span>
                      {patron.tier === 'Obsidian VIP' && (
                        <Crown className="h-3.5 w-3.5 text-[#E5A93C]" />
                      )}
                    </div>
                    <div className="font-mono-code text-[11px] text-[#8E8B84]">
                      {patron.city}, {patron.country} · {patron.favoriteGenre}
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono-code">
                  <div className="text-sm font-semibold text-[#E5A93C] tabular-nums">
                    ${patron.lifetimeValue.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-[#8E8B84] tabular-nums">
                    {patron.invoices} orders · avg ${patron.avgTicket.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Artist Performance Tiering */}
        <div className="lg:col-span-6 rounded-xl hairline-all bg-[#0B0B0F] p-5 space-y-5">
          <div className="flex items-center justify-between hairline-b pb-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#E5A93C]" />
              <h3 className="font-editorial text-2xl text-[#F3EFEA]">
                Artist Performance Tiering
              </h3>
            </div>
            <span className="font-mono-code text-[11px] text-[#8E8B84]">
              DENSE_RANK() Merchandising
            </span>
          </div>

          <div className="space-y-3">
            {ARTIST_TIERS.map((artist) => {
              const pct = (artist.revenue / ARTIST_TIERS[0].revenue) * 100;
              const isTier1 = artist.rank <= 5;
              return (
                <div key={artist.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-code text-[11px] text-[#8E8B84] w-5 tabular-nums">
                        #{artist.rank}
                      </span>
                      <span className="font-medium text-[#F3EFEA]">
                        {artist.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono-code text-[10px] ${
                          isTier1
                            ? 'bg-[#E5A93C]/15 text-[#E5A93C]'
                            : 'bg-white/[0.05] text-[#8E8B84]'
                        }`}
                      >
                        {isTier1 ? 'Front-Page Promo' : 'Editorial Spotlight'}
                      </span>
                    </div>
                    <div className="font-mono-code text-xs text-[#F3EFEA] tabular-nums">
                      ${artist.revenue.toFixed(2)}
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isTier1 ? '#E5A93C' : '#34D399',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Curated Content Layer: Playlist Saturation */}
      <section className="rounded-xl hairline-all bg-[#0B0B0F] p-5">
        <div className="mb-4 flex items-center justify-between hairline-b pb-3">
          <div className="flex items-center gap-2">
            <ListMusic className="h-4 w-4 text-[#A78BFA]" />
            <h3 className="font-editorial text-2xl text-[#F3EFEA]">
              Curated Content Layer · Playlist Attribution
            </h3>
          </div>
          <span className="font-mono-code text-[11px] text-[#8E8B84]">
            playlist → playlist_track → invoice_line
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PLAYLIST_METRICS.map((pl) => (
            <div
              key={pl.name}
              className="rounded-lg bg-[#070709] p-4 hairline-all space-y-2"
            >
              <div className="text-sm font-semibold text-[#F3EFEA] truncate">
                {pl.name}
              </div>
              <div className="font-mono-code text-lg font-semibold text-[#A78BFA] tabular-nums">
                ${pl.attributedRevenue.toFixed(2)}
              </div>
              <div className="font-mono-code text-[11px] text-[#8E8B84] tabular-nums">
                {pl.curatedTracks.toLocaleString()} curated ·{' '}
                {pl.downstreamPurchases.toLocaleString()} buys
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
