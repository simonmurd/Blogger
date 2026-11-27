import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SheetDeckTab } from '../data/blogData';
import { Search, ExternalLink, Table2, Users, TrendingUp, Clock, X } from 'lucide-react';

interface SheetDeckPreviewProps {
  tabs: SheetDeckTab[];
  darkMode: boolean;
  compact?: boolean;
}

export const SheetDeckPreview: React.FC<SheetDeckPreviewProps> = ({ tabs, darkMode, compact = false }) => {
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);
  const [studentQuery, setStudentQuery] = useState<string>('');
  const [summaryOnly, setSummaryOnly] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<string[] | null>(null);
  const [atScrollEnd, setAtScrollEnd] = useState<boolean>(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const currentTab = tabs[activeTabIdx] || tabs[0];

  useEffect(() => {
    setSelectedRow(null);
    setAtScrollEnd(false);
    if (tableWrapRef.current) {
      tableWrapRef.current.scrollLeft = 0;
    }
  }, [activeTabIdx, summaryOnly]);

  useEffect(() => {
    if (!selectedRow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRow(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedRow]);

  const visibleColumnIndices = useMemo(() => {
    return currentTab.headers
      .map((h, idx) => ({ h, idx }))
      .filter(({ h, idx }) => !summaryOnly || idx < 2 || h.isSummary)
      .map(({ idx }) => idx);
  }, [currentTab, summaryOnly]);

  const filteredRows = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return currentTab.rows;
    return currentTab.rows.filter((row) => (row[1] || '').toLowerCase().includes(q));
  }, [currentTab, studentQuery]);

  const avgSummaryScore = useMemo(() => {
    const lastIdx = currentTab.headers.length - 1;
    const nums = filteredRows
      .map((r) => parseFloat(r[lastIdx]))
      .filter((n) => !isNaN(n));
    if (nums.length === 0) return '–';
    return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length).toString();
  }, [currentTab, filteredRows]);

  const renderCellContent = (value: string, isSummary?: boolean) => {
    const trimmed = value.trim();
    if (trimmed === '✓' || trimmed === 'H') {
      return (
        <span
          className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-[11px] font-bold ${
            darkMode
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          }`}
        >
          {trimmed}
        </span>
      );
    }
    if (trimmed === 'S') {
      return (
        <span
          className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-[11px] font-bold ${
            darkMode
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          S
        </span>
      );
    }
    if (trimmed === 'I') {
      return (
        <span
          className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-[11px] font-bold ${
            darkMode
              ? 'bg-sky-500/15 text-sky-300 border border-sky-500/25'
              : 'bg-sky-50 text-sky-700 border border-sky-200'
          }`}
        >
          I
        </span>
      );
    }
    if (trimmed === 'A') {
      return (
        <span
          className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-[11px] font-bold ${
            darkMode
              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          A
        </span>
      );
    }
    if (trimmed === '0' && !isSummary) {
      return <span className="text-slate-400 dark:text-slate-600 font-mono text-[11px]">0</span>;
    }
    if (isSummary) {
      const num = parseFloat(trimmed);
      const isHigh = !isNaN(num) && num >= 75;
      return (
        <span
          className={`font-mono font-bold tabular-nums text-xs ${
            isHigh
              ? 'text-blue-600 dark:text-sky-400'
              : darkMode
                ? 'text-slate-200'
                : 'text-slate-800'
          }`}
        >
          {trimmed || '–'}
        </span>
      );
    }
    return <span className="font-mono tabular-nums text-xs">{trimmed || '–'}</span>;
  };

  const handleJumpScroll = () => {
    const el = tableWrapRef.current;
    if (!el) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
      setAtScrollEnd(false);
    } else {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
      setAtScrollEnd(true);
    }
  };

  const borderCls = darkMode ? 'border-slate-800' : 'border-slate-200';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-500';
  const stickyBg = darkMode ? 'bg-[#0b1220]' : 'bg-white';
  const stickyHeaderBg = darkMode ? 'bg-[#0f172a]' : 'bg-slate-50';
  const stickyRightSumBg = darkMode ? 'bg-[#0d1629]' : 'bg-[#f8fbff]';

  const summaryCols = currentTab.headers
    .map((h, idx) => ({ h, idx }))
    .filter(({ h, idx }) => idx >= 2 && h.isSummary);
  const detailCols = currentTab.headers
    .map((h, idx) => ({ h, idx }))
    .filter(({ h, idx }) => idx >= 2 && !h.isSummary);

  return (
    <>
      <div
        className={`my-6 rounded-2xl border overflow-hidden ${
          darkMode
            ? 'bg-[#0b1220]/95 border-slate-800 shadow-xl shadow-black/40'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        {/* Top Deck Header & Tabs */}
        <div className={`${compact ? 'p-2.5' : 'px-4 py-3'} border-b ${borderCls} flex flex-wrap items-center justify-between gap-2`}>
          <div className="flex items-center gap-2">
            <div className={`${compact ? 'w-7 h-7' : 'w-8 h-8'} rounded-lg bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shrink-0`}>
              <Table2 className="w-4 h-4" />
            </div>
            <div>
              <div className={`font-display ${compact ? 'text-[13px]' : 'text-xs'} font-bold leading-tight`}>
                Data Live Google Sheets
              </div>
              <div className={`text-[11px] ${mutedCls}`}>{currentTab.subtitle}</div>
            </div>
          </div>

          {/* Segmented Sheet Tabs */}
          <div
            className={`${compact ? 'grid grid-cols-2 w-full gap-1' : 'inline-flex items-center gap-1'} p-1 rounded-xl border ${
              darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200/80'
            }`}
          >
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabIdx(idx)}
                className={`${compact ? 'min-h-[36px] px-1.5 py-1.5 text-center truncate text-[11px]' : 'min-h-[36px] px-3 py-1.5 text-[11.5px]'} rounded-lg font-bold transition-all whitespace-nowrap ${
                  activeTabIdx === idx
                    ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm'
                    : darkMode
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Strip + Search Toolbar */}
        <div
          className={`${compact ? 'p-2.5' : 'px-4 py-3'} border-b ${borderCls} flex flex-wrap items-center justify-between gap-2.5 ${
            darkMode ? 'bg-slate-900/50' : 'bg-slate-50/70'
          }`}
        >
          <div className={`flex flex-wrap items-center ${compact ? 'w-full justify-between gap-2 text-[11px]' : 'gap-4 text-xs'} ${mutedCls}`}>
            <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
              <Users className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
              <strong className={darkMode ? 'text-slate-100' : 'text-slate-900'}>{filteredRows.length}</strong> Siswa
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              Rata-rata: <strong className={darkMode ? 'text-slate-100' : 'text-slate-900'}>{avgSummaryScore}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
              <Clock className="w-3.5 h-3.5 text-sky-500" />
              {currentTab.updatedAt}
            </span>
          </div>

          <div className={compact ? 'grid grid-cols-2 gap-1.5 w-full' : 'flex flex-wrap items-center gap-2'}>
            {/* Student Search */}
            <div className={compact ? 'col-span-2 relative w-full' : 'relative'}>
              <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${mutedCls}`} />
              <input
                type="text"
                placeholder="Cari nama siswa..."
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                className={`pl-8 pr-3 py-1.5 text-xs rounded-lg border outline-none transition-colors ${
                  compact ? 'w-full min-h-[36px]' : 'w-48 min-h-[38px]'
                } ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-sky-500'
                    : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500'
                }`}
              />
            </div>

            {/* Summary Toggle */}
            <button
              type="button"
              onClick={() => setSummaryOnly(!summaryOnly)}
              className={`${compact ? 'min-h-[36px]' : 'min-h-[38px]'} px-3 py-1.5 rounded-lg border text-[11.5px] font-bold transition-colors whitespace-nowrap text-center ${
                summaryOnly
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-sky-500'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-500'
              }`}
            >
              {summaryOnly ? 'Tampilkan Semua' : 'Ringkasan Akhir'}
            </button>

            <a
              href={currentTab.sheetUrl}
              target="_blank"
              rel="noreferrer"
              className={`${compact ? 'min-h-[36px]' : 'min-h-[38px]'} inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border text-[11.5px] font-bold transition-colors whitespace-nowrap ${
                darkMode
                  ? 'bg-slate-950 border-slate-800 text-sky-400 hover:border-sky-500'
                  : 'bg-white border-slate-200 text-blue-600 hover:border-blue-500'
              }`}
            >
              <span>Sheet Asli</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Scrollable Native Table with Sticky Left & Right Summary */}
        <div
          ref={tableWrapRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            setAtScrollEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
          }}
          className={`${compact ? 'max-h-[380px]' : 'max-h-[540px]'} overflow-auto overscroll-contain`}
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead className={`sticky top-0 z-20 ${stickyHeaderBg} border-b ${borderCls}`}>
              <tr>
                {visibleColumnIndices.map((colIdx, vPos) => {
                  const header = currentTab.headers[colIdx];
                  const isNo = colIdx === 0;
                  const isNama = colIdx === 1;
                  const isLastSum = !compact && header.isSummary && vPos === visibleColumnIndices.length - 1;
                  return (
                    <th
                      key={colIdx}
                      className={`py-2.5 font-bold whitespace-nowrap border-b ${borderCls} ${
                        isNo
                          ? `sticky left-0 z-30 ${stickyHeaderBg} ${compact ? 'w-7 min-w-[28px] max-w-[28px] px-1' : 'w-9 min-w-[36px] px-2'} text-center`
                          : isNama
                            ? `sticky z-30 ${stickyHeaderBg} ${compact ? 'left-7 min-w-[110px] max-w-[124px] px-1.5 truncate' : 'left-9 min-w-[148px] max-w-[185px] px-2.5'} border-r ${borderCls}`
                            : isLastSum
                              ? `sticky right-0 z-30 ${stickyHeaderBg} px-2.5 text-center border-l ${borderCls}`
                              : compact
                                ? 'px-1.5 min-w-[30px] text-center'
                                : 'px-2 text-center'
                      } ${header.isSummary ? 'text-blue-600 dark:text-sky-400' : mutedCls}`}
                    >
                      {header.label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-slate-800/70' : 'divide-slate-100'}`}>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumnIndices.length} className={`py-8 text-center ${mutedCls}`}>
                    Siswa dengan nama &ldquo;{studentQuery}&rdquo; tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    onClick={() => setSelectedRow(row)}
                    title={`Ketuk untuk rincian lengkap ${row[1] || ''}`}
                    className={`cursor-pointer transition-colors ${
                      darkMode ? 'hover:bg-slate-900/70' : 'hover:bg-blue-50/40'
                    }`}
                  >
                    {visibleColumnIndices.map((colIdx, vPos) => {
                      const cell = row[colIdx] ?? '';
                      const isNo = colIdx === 0;
                      const isNama = colIdx === 1;
                      const isSummary = currentTab.headers[colIdx]?.isSummary;
                      const isLastSum = !compact && isSummary && vPos === visibleColumnIndices.length - 1;
                      return (
                        <td
                          key={colIdx}
                          className={`whitespace-nowrap ${compact ? 'py-2' : 'py-2.5'} ${
                            isNo
                              ? `sticky left-0 z-10 ${stickyBg} ${compact ? 'w-7 min-w-[28px] max-w-[28px] px-1 text-[10.5px]' : 'w-9 min-w-[36px] px-2'} text-center font-mono tabular-nums ${mutedCls}`
                              : isNama
                                ? `sticky z-10 ${stickyBg} ${compact ? 'left-7 min-w-[110px] max-w-[124px] px-1.5 text-[11px] truncate' : 'left-9 min-w-[148px] max-w-[185px] px-2.5 truncate'} font-semibold border-r ${borderCls}`
                                : isLastSum
                                  ? `sticky right-0 z-10 ${stickyRightSumBg} px-2.5 text-center border-l ${borderCls}`
                                  : compact
                                    ? 'px-1.5 min-w-[30px] text-center'
                                    : 'px-2 text-center'
                          }`}
                        >
                          {isNama || isNo ? cell : renderCellContent(cell, isSummary)}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Hint & Quick Jump */}
        <div
          className={`${compact ? 'px-3 py-2 text-[10.5px]' : 'px-4 py-2.5 text-[11px]'} border-t ${borderCls} ${stickyHeaderBg} ${mutedCls} flex flex-wrap items-center justify-between gap-2`}
        >
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>Ketuk baris siswa untuk rincian lengkap</span>
            <button
              type="button"
              onClick={handleJumpScroll}
              className={`px-2 py-0.5 rounded border font-bold text-[10.5px] ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-sky-400 hover:border-sky-500'
                  : 'bg-white border-slate-200 text-blue-600 hover:border-blue-500'
              }`}
            >
              {atScrollEnd ? '← Ke Awal' : 'Ke Kolom Akhir →'}
            </button>
          </span>
          <span>
            <strong className="text-emerald-600 dark:text-emerald-400">✓ / H</strong> Hadir ·{' '}
            <strong className="text-amber-600 dark:text-amber-400">S</strong> Sakit ·{' '}
            <strong className="text-sky-600 dark:text-sky-400">I</strong> Izin ·{' '}
            <strong className="text-rose-600 dark:text-rose-400">A</strong> Alpha
          </span>
        </div>
      </div>

      {/* Student Detail Modal / Bottom Sheet */}
      {selectedRow &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedRow(null);
            }}
            className={`fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex ${
              compact ? 'items-end p-0' : 'items-center justify-center p-4'
            }`}
          >
            <div
              className={`w-full ${
                compact ? 'rounded-t-2xl border-t max-h-[85vh]' : 'max-w-2xl rounded-2xl border max-h-[85vh]'
              } flex flex-col overflow-hidden shadow-2xl ${
                darkMode ? 'bg-[#0b1220] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className={`px-4 py-3.5 border-b ${borderCls} ${stickyHeaderBg} flex items-center justify-between gap-3`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 text-blue-600 dark:text-sky-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {selectedRow[0] || '#'}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold truncate">{selectedRow[1] || 'Siswa'}</div>
                    <div className={`text-[11px] truncate ${mutedCls}`}>
                      {currentTab.label} · {currentTab.subtitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup rincian siswa"
                  onClick={() => setSelectedRow(null)}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    darkMode ? 'border-slate-700 bg-slate-900 text-slate-300' : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-4">
                {summaryCols.length > 0 && (
                  <div>
                    <div className={`text-[10.5px] font-bold uppercase tracking-wider mb-2 ${mutedCls}`}>
                      Ringkasan Akhir
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {summaryCols.map(({ h, idx }) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border text-center ${
                            darkMode ? 'border-blue-500/25 bg-blue-500/10' : 'border-blue-200 bg-blue-50/70'
                          }`}
                        >
                          <div className={`text-[10px] font-bold uppercase ${mutedCls}`}>{h.label}</div>
                          <div className="font-mono text-base font-extrabold text-blue-600 dark:text-sky-400 mt-0.5">
                            {(selectedRow[idx] || '').trim() || '–'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailCols.length > 0 && (
                  <div>
                    <div className={`text-[10.5px] font-bold uppercase tracking-wider mb-2 ${mutedCls}`}>
                      Rincian Per Pertemuan / Tugas ({detailCols.length} kolom)
                    </div>
                    <div className={`grid ${compact ? 'grid-cols-4 gap-1.5' : 'grid-cols-6 sm:grid-cols-8 gap-2'}`}>
                      {detailCols.map(({ h, idx }) => (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 ${
                            darkMode ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <span className={`text-[10px] font-bold truncate max-w-full ${mutedCls}`}>{h.label}</span>
                          {renderCellContent(selectedRow[idx] ?? '', false)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

