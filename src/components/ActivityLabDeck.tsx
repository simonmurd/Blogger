import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Terminal,
  Upload,
  PenTool,
  Target,
  Search,
  Maximize2,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { ActivityItem, ActivityLink, splitInlineCodeTokens } from '../utils/activityParser';

interface ActivityLabDeckProps {
  activities: ActivityItem[];
  darkMode: boolean;
  compact?: boolean;
}

type FilterMode = 'all' | 'latest' | 'tasks';

function renderInlineCode(text: string, darkMode: boolean) {
  const parts = splitInlineCodeTokens(text);
  return parts.map((part, i) =>
    part.isCode ? (
      <code
        key={i}
        className={`px-1.5 py-0.5 rounded font-mono text-[0.88em] font-semibold ${
          darkMode
            ? 'bg-sky-500/15 text-sky-300 border border-sky-500/25'
            : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}
      >
        {part.text}
      </code>
    ) : (
      <React.Fragment key={i}>{part.text}</React.Fragment>
    )
  );
}

function getLinkIcon(kind: ActivityLink['kind']) {
  switch (kind) {
    case 'submit':
      return <Upload className="w-3.5 h-3.5 shrink-0" />;
    case 'essay':
      return <PenTool className="w-3.5 h-3.5 shrink-0" />;
    case 'module':
      return <Terminal className="w-3.5 h-3.5 shrink-0" />;
    default:
      return <FileText className="w-3.5 h-3.5 shrink-0" />;
  }
}

export const ActivityLabDeck: React.FC<ActivityLabDeckProps> = ({
  activities,
  darkMode,
  compact = false,
}) => {
  const sortedDesc = useMemo(
    () => [...activities].sort((a, b) => b.number - a.number),
    [activities]
  );

  // Latest 2 activities expanded by default
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    sortedDesc.slice(0, 2).forEach((item) => {
      init[item.id] = true;
    });
    return init;
  });

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [lightboxImage, setLightboxImage] = useState<{ url: string; alt: string } | null>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  const filtered = useMemo(() => {
    let list = sortedDesc;
    if (filterMode === 'latest') {
      list = list.slice(0, 3);
    } else if (filterMode === 'tasks') {
      list = list.filter((item) =>
        item.links.some((l) => l.kind === 'submit' || l.kind === 'essay' || l.kind === 'module')
      );
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((item) => {
        const haystack = [
          `kegiatan ${item.number}`,
          item.date,
          item.moduleTitle,
          item.focusText || '',
          item.kdText || '',
          ...item.bullets,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }
    return list;
  }, [sortedDesc, filterMode, query]);

  const allExpanded = filtered.length > 0 && filtered.every((item) => Boolean(expandedIds[item.id]));

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpandAll = () => {
    const nextState = !allExpanded;
    const nextMap: Record<string, boolean> = { ...expandedIds };
    filtered.forEach((item) => {
      nextMap[item.id] = nextState;
    });
    setExpandedIds(nextMap);
  };

  const surface = darkMode ? 'bg-[#0b1222] border-slate-800' : 'bg-white border-slate-200';
  const cardBg = darkMode ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50/70 border-slate-200';
  const textMain = darkMode ? 'text-slate-100' : 'text-slate-900';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <section
      aria-label="Daftar Kegiatan Belajar Terstruktur"
      className={`my-6 rounded-2xl border overflow-hidden shadow-sm ${surface}`}
    >
      {/* Deck Header */}
      <div
        className={`px-4 py-3.5 sm:px-5 border-b flex flex-wrap items-center justify-between gap-3 ${
          darkMode ? 'bg-[#0f172a]/90 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              darkMode
                ? 'bg-sky-500/15 border-sky-500/30 text-sky-400'
                : 'bg-blue-50 border-blue-200 text-blue-600'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className={`font-display text-sm sm:text-base font-bold truncate ${textMain}`}>
              Auto Activity Cards · Pertemuan KKA
            </h2>
            <p className={`text-[11px] sm:text-xs ${textMuted}`}>
              {activities.length} pertemuan terindeks · 2 kegiatan terbaru terbuka otomatis
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleExpandAll}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors min-h-[36px] ${
            darkMode
              ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-500/50'
              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400'
          }`}
        >
          {allExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {allExpanded ? 'Tutup Semua' : 'Buka Semua'}
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div
        className={`px-4 py-3 sm:px-5 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'border-slate-800/80 bg-[#0b1222]' : 'border-slate-200/80 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kegiatan">
          {(
            [
              { id: 'all', label: `Semua (${activities.length})` },
              { id: 'latest', label: '3 Terbaru' },
              { id: 'tasks', label: 'Ada Tugas' },
            ] as const
          ).map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : darkMode
                      ? 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className={`relative ${compact ? 'w-full' : 'w-full sm:w-56'}`}>
          <Search
            className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${textMuted}`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari modul, fungsi, no..."
            aria-label="Cari kegiatan"
            className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs outline-none transition-colors min-h-[36px] ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-sky-500'
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
            }`}
          />
        </div>
      </div>

      {/* Cards Stack */}
      <div className="p-3.5 sm:p-5 space-y-3">
        {filtered.length === 0 ? (
          <div className={`py-8 text-center text-xs sm:text-sm ${textMuted}`}>
            Tidak ada kegiatan yang cocok dengan filter pencarian.
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = Boolean(expandedIds[item.id]);
            const isNewest = item.number === sortedDesc[0]?.number;
            return (
              <div
                key={item.id}
                className={`rounded-xl border transition-all overflow-hidden ${cardBg} ${
                  isOpen
                    ? darkMode
                      ? 'border-sky-500/40'
                      : 'border-blue-300 shadow-sm'
                    : ''
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(item.id)}
                  className={`w-full text-left px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-3 transition-colors min-h-[52px] ${
                    darkMode ? 'hover:bg-slate-800/60' : 'hover:bg-slate-100/80'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border ${
                          isNewest
                            ? darkMode
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : darkMode
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        Kegiatan {String(item.number).padStart(2, '0')}
                      </span>
                      <span className={`text-[11px] font-medium tabular-nums ${textMuted}`}>
                        {item.date}
                      </span>
                      {item.links.some((l) => l.kind === 'submit' || l.kind === 'essay') && (
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${
                            darkMode ? 'bg-sky-500/10 text-sky-400' : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          Ada Tugas
                        </span>
                      )}
                    </div>
                    <div className={`font-display font-bold text-sm sm:text-[15px] leading-snug ${textMain}`}>
                      {item.moduleTitle}
                    </div>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      darkMode
                        ? 'border-slate-700 bg-slate-900 text-slate-300'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div
                    className={`px-3.5 pb-4 pt-3 sm:px-4 sm:pb-4 border-t space-y-3.5 ${
                      darkMode ? 'border-slate-800/90 bg-[#0b1222]/60' : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    {item.kdText && (
                      <p className={`text-xs sm:text-sm leading-relaxed ${textMuted}`}>
                        <strong className={textMain}>Kompetensi Dasar:</strong> {item.kdText}
                      </p>
                    )}

                    {item.focusText && (
                      <div
                        className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed ${
                          darkMode
                            ? 'bg-sky-950/35 border-sky-500/25 text-slate-200'
                            : 'bg-blue-50/70 border-blue-200 text-slate-800'
                        }`}
                      >
                        <Target
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            darkMode ? 'text-sky-400' : 'text-blue-600'
                          }`}
                        />
                        <div>
                          <span className="font-bold">Fokus Utama: </span>
                          {item.focusText}
                        </div>
                      </div>
                    )}

                    {item.bullets.length > 0 && (
                      <div className="space-y-1.5">
                        <div className={`text-[11px] font-bold uppercase tracking-wider ${textMuted}`}>
                          Materi Pembahasan
                        </div>
                        <ul className="space-y-1.5">
                          {item.bullets.map((bullet, idx) => {
                            const numMatch = bullet.match(/^(\d+\.)\s+(.+)$/);
                            return (
                              <li
                                key={idx}
                                className={`flex items-start gap-2 text-xs sm:text-sm leading-relaxed ${
                                  darkMode ? 'text-slate-300' : 'text-slate-700'
                                }`}
                              >
                                {numMatch ? (
                                  <>
                                    <span
                                      className={`font-mono text-xs font-bold shrink-0 mt-0.5 min-w-[22px] ${
                                        darkMode ? 'text-emerald-400' : 'text-emerald-600'
                                      }`}
                                    >
                                      {numMatch[1]}
                                    </span>
                                    <span>{renderInlineCode(numMatch[2], darkMode)}</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2
                                      className={`w-3.5 h-3.5 shrink-0 mt-1 ${
                                        darkMode ? 'text-emerald-400' : 'text-emerald-600'
                                      }`}
                                    />
                                    <span>{renderInlineCode(bullet, darkMode)}</span>
                                  </>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {item.notes.length > 0 && (
                      <div className={`space-y-1 text-xs sm:text-sm ${textMuted}`}>
                        {item.notes.map((note, idx) => (
                          <p key={idx}>{renderInlineCode(note, darkMode)}</p>
                        ))}
                      </div>
                    )}

                    {item.outcomeText && (
                      <div
                        className={`p-3 rounded-xl border text-xs sm:text-sm ${
                          darkMode
                            ? 'bg-emerald-950/25 border-emerald-500/25 text-emerald-200'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}
                      >
                        <strong className="font-bold">Hasil Praktik: </strong>
                        {item.outcomeText}
                      </div>
                    )}

                    {item.images.length > 0 && (
                      <div className="space-y-1.5">
                        <div className={`text-[11px] font-bold uppercase tracking-wider ${textMuted}`}>
                          Referensi Kode (Ketuk untuk perbesar HD)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.images.map((img, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setLightboxImage({ url: img.fullUrl, alt: img.alt })}
                              className={`group relative rounded-xl border overflow-hidden text-left transition-all ${
                                darkMode
                                  ? 'border-slate-700 bg-slate-900 hover:border-sky-400'
                                  : 'border-slate-200 bg-slate-50 hover:border-blue-400'
                              }`}
                            >
                              <img
                                src={img.thumbUrl}
                                alt={img.alt}
                                loading="lazy"
                                className="w-full max-h-44 object-contain bg-white p-2"
                              />
                              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/85 text-white text-[11px] font-semibold">
                                <Maximize2 className="w-3 h-3" />
                                Perbesar HD
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.links.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-2">
                        {item.links.map((link, idx) => {
                          const btnClass =
                            link.kind === 'submit'
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                              : link.kind === 'module' || link.kind === 'essay'
                                ? 'bg-blue-600 hover:bg-blue-500 text-white border-blue-500'
                                : darkMode
                                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300';

                          return (
                            <a
                              key={idx}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors min-h-[40px] ${btnClass}`}
                            >
                              {getLinkIcon(link.kind)}
                              <span>{link.label}</span>
                              <ExternalLink className="w-3 h-3 opacity-80" />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Lightbox HD Modal (Portaled to document.body to bypass parent backdrop-blur containing block) */}
      {lightboxImage && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Gambar Resolusi Penuh"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-2xl bg-[#0b1222] border border-slate-700 p-3 sm:p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-200">{lightboxImage.alt}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Tutup pratinjau"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                <X className="w-4 h-4" />
                Tutup
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-white p-2 flex items-center justify-center">
              <img src={lightboxImage.url} alt={lightboxImage.alt} className="max-w-full h-auto" />
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};
