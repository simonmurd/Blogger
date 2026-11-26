import React, { useMemo, useState } from 'react';
import {
  TKJ_COVER_COMBINATIONS,
  TKJ_COVER_CLUSTERS,
  TkjCoverCluster
} from '../data/tkjCoverCombinations';
import { Check, Copy, Moon, Search, Sparkles, Sun, X } from 'lucide-react';

export const TkjCoverGallery: React.FC = () => {
  const [darkPreview, setDarkPreview] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCluster, setActiveCluster] = useState<'Semua' | TkjCoverCluster>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleCopySvg = (id: string, svgMarkup: string) => {
    const htmlBlock = `<div class="post-cover-visual">\n${svgMarkup}\n</div>`;
    navigator.clipboard.writeText(htmlBlock);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clusterCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: TKJ_COVER_COMBINATIONS.length };
    for (const c of TKJ_COVER_COMBINATIONS) {
      map[c.cluster] = (map[c.cluster] || 0) + 1;
    }
    return map;
  }, []);

  const filteredCovers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TKJ_COVER_COMBINATIONS.filter((item) => {
      if (activeCluster !== 'Semua' && item.cluster !== activeCluster) return false;
      if (!q) return true;
      const haystack = `${item.number} ${item.title} ${item.cluster} ${item.domain} ${item.subtitle} ${item.triggerLabels.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCluster, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{TKJ_COVER_COMBINATIONS.length} Kombinasi Cover Futuristik TKJ / TJKT</span>
            </div>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Seluruh {TKJ_COVER_COMBINATIONS.length} desain vektor adaptif di bawah ini otomatis menyesuaikan mode terang/gelap dan tertanam langsung di Tema XML Blogger sesuai topik artikel, atau dapat disalin satu per satu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari VLAN, Docker, AI, OTDR..."
                aria-label="Cari kombinasi cover TKJ"
                className="w-56 sm:w-64 pl-8 pr-7 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian cover"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDarkPreview(!darkPreview)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs font-semibold text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              {darkPreview ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-400" />
                  <span>Preview Gelap (Obsidian)</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Preview Terang</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Cluster Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-800/80" role="tablist" aria-label="Filter kategori cover TKJ">
          <button
            type="button"
            role="tab"
            aria-selected={activeCluster === 'Semua'}
            onClick={() => setActiveCluster('Semua')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeCluster === 'Semua'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Semua ({clusterCounts.Semua})
          </button>
          {TKJ_COVER_CLUSTERS.map((cluster) => (
            <button
              key={cluster}
              type="button"
              role="tab"
              aria-selected={activeCluster === cluster}
              onClick={() => setActiveCluster(cluster)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeCluster === cluster
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cluster} ({clusterCounts[cluster] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Result Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Menampilkan <strong className="text-slate-200 tabular-nums">{filteredCovers.length}</strong> dari{' '}
          <strong className="text-slate-200 tabular-nums">{TKJ_COVER_COMBINATIONS.length}</strong> kombinasi cover
          {activeCluster !== 'Semua' ? ` · Kategori ${activeCluster}` : ''}
        </span>
        {(activeCluster !== 'Semua' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setActiveCluster('Semua');
              setSearchQuery('');
            }}
            className="text-sky-400 hover:text-sky-300 font-semibold"
          >
            Reset Filter
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredCovers.length === 0 ? (
        <div className="p-10 rounded-2xl border border-slate-800 bg-slate-900/60 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-200">
            Tidak ada kombinasi cover yang cocok dengan "{searchQuery}"
          </p>
          <p className="text-xs text-slate-400">
            Coba kata kunci lain seperti VLAN, Fiber, Firewall, Debian, Docker, AI, ESP32, atau UKK.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5" data-testid="cover-gallery-grid">
          {filteredCovers.map((item) => {
            const svgMarkup = item.buildSvgMarkup({ darkMode: darkPreview, cssVars: false });
            const isCopied = copiedId === item.id;

            return (
              <article
                key={item.id}
                data-testid="cover-gallery-card"
                className={`rounded-2xl border p-5 transition-colors ${
                  darkPreview
                    ? 'bg-[#0b1120] border-slate-800 hover:border-sky-500/40'
                    : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 mb-2.5">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${darkPreview ? 'text-sky-400' : 'text-blue-600'}`}>
                      {item.number}.
                    </span>
                    <h3 className={`font-display text-sm font-bold truncate ${darkPreview ? 'text-white' : 'text-slate-900'}`}>
                      {item.title}
                    </h3>
                  </div>
                  <span className={`font-mono text-[11px] shrink-0 ${darkPreview ? 'text-slate-400' : 'text-slate-500'}`}>
                    {item.cluster}
                  </span>
                </div>

                {/* Cover SVG Preview Card matching Blogger Feed */}
                <div
                  className={`h-32 w-full rounded-xl border bg-gradient-to-br overflow-hidden mb-3 [&>svg]:w-full [&>svg]:h-full [&>svg]:block ${
                    darkPreview
                      ? 'from-[#0b1326] via-[#0f1a33] to-[#0a1020] border-slate-800/90'
                      : 'from-slate-100 via-sky-50/70 to-blue-50/70 border-slate-200/80'
                  }`}
                  dangerouslySetInnerHTML={{ __html: svgMarkup }}
                />

                <p className={`text-xs leading-relaxed mb-3.5 ${darkPreview ? 'text-slate-400' : 'text-slate-600'}`}>
                  {item.subtitle}
                </p>

                <div className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${darkPreview ? 'border-slate-800/80' : 'border-slate-100'}`}>
                  <div className={`flex flex-wrap items-center gap-1.5 text-[11px] font-mono ${darkPreview ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span>{item.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.triggerLabels.slice(0, 3).join(' / ')}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopySvg(item.id, item.buildSvgMarkup({ cssVars: true }))}
                    aria-label={`Salin SVG ${item.title}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                      darkPreview
                        ? 'bg-slate-900 border-slate-700 text-sky-400 hover:bg-slate-800'
                        : 'bg-slate-50 border-slate-200 text-blue-600 hover:bg-slate-100'
                    }`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Tersalin' : 'Salin SVG'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
