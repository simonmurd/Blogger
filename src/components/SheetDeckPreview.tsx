import React, { useState, useMemo } from 'react';
import { SheetDeckTab } from '../data/blogData';
import { Search, ExternalLink, Table2, Users, TrendingUp, Clock } from 'lucide-react';

interface SheetDeckPreviewProps {
  tabs: SheetDeckTab[];
  darkMode: boolean;
  compact?: boolean;
}

export const SheetDeckPreview: React.FC<SheetDeckPreviewProps> = ({ tabs, darkMode, compact = false }) => {
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);
  const [studentQuery, setStudentQuery] = useState<string>('');
  const [summaryOnly, setSummaryOnly] = useState<boolean>(false);

  const currentTab = tabs[activeTabIdx] || tabs[0];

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
          {trimmed}
        </span>
      );
    }
    return <span className="font-mono tabular-nums text-xs">{trimmed}</span>;
  };

  const borderCls = darkMode ? 'border-slate-800' : 'border-slate-200';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-500';
  const stickyBg = darkMode ? 'bg-[#0b1220]' : 'bg-white';
  const stickyHeaderBg = darkMode ? 'bg-[#0f172a]' : 'bg-slate-50';

  return (
    <div
      className={`my-6 rounded-2xl border overflow-hidden ${
        darkMode
          ? 'bg-[#0b1220]/95 border-slate-800 shadow-xl shadow-black/40'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      {/* Top Deck Header & Tabs */}
      <div className={`${compact ? 'p-3' : 'px-4 py-3'} border-b ${borderCls} flex flex-wrap items-center justify-between gap-2.5`}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shrink-0">
            <Table2 className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display text-xs font-bold leading-tight">Data Live Google Sheets</div>
            <div className={`text-[11px] ${mutedCls}`}>{currentTab.subtitle}</div>
          </div>
        </div>

        {/* Segmented Sheet Tabs */}
        <div
          className={`${compact ? 'grid grid-cols-2 w-full' : 'inline-flex items-center'} p-1 rounded-xl border ${
            darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200/80'
          }`}
        >
          {tabs.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTabIdx(idx)}
              className={`${compact ? 'px-2 py-1.5 text-center truncate' : 'px-3 py-1.5'} rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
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
        className={`${compact ? 'p-3' : 'px-4 py-3'} border-b ${borderCls} flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'bg-slate-900/50' : 'bg-slate-50/70'
        }`}
      >
        <div className={`flex flex-wrap items-center ${compact ? 'gap-3 text-[11px]' : 'gap-4 text-xs'} ${mutedCls}`}>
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
                compact ? 'w-full' : 'w-44'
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
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap text-center ${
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
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap ${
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

      {/* Scrollable Native Table with Sticky Header & Sticky Nama Column */}
      <div className={`${compact ? 'max-h-[320px]' : 'max-h-[380px]'} overflow-auto`}>
        <table className="w-full text-left border-collapse text-xs">
          <thead className={`sticky top-0 z-20 ${stickyHeaderBg} border-b ${borderCls}`}>
            <tr>
              {visibleColumnIndices.map((colIdx) => {
                const header = currentTab.headers[colIdx];
                const isNo = colIdx === 0;
                const isNama = colIdx === 1;
                return (
                  <th
                    key={colIdx}
                    className={`py-2.5 font-bold whitespace-nowrap border-b ${borderCls} ${
                      isNo
                        ? `sticky left-0 z-30 ${stickyHeaderBg} ${compact ? 'w-8 min-w-[32px] px-1' : 'w-10 px-2.5'} text-center`
                        : isNama
                          ? `sticky z-30 ${stickyHeaderBg} ${compact ? 'left-8 min-w-[116px] max-w-[136px] px-2 truncate' : 'left-10 min-w-[155px] px-2.5'} border-r ${borderCls}`
                          : 'px-2.5 text-center'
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
                  className={`transition-colors ${
                    darkMode ? 'hover:bg-slate-900/70' : 'hover:bg-blue-50/40'
                  }`}
                >
                  {visibleColumnIndices.map((colIdx) => {
                    const cell = row[colIdx] ?? '';
                    const isNo = colIdx === 0;
                    const isNama = colIdx === 1;
                    const isSummary = currentTab.headers[colIdx]?.isSummary;
                    return (
                      <td
                        key={colIdx}
                        className={`py-2 whitespace-nowrap ${
                          isNo
                            ? `sticky left-0 z-10 ${stickyBg} ${compact ? 'w-8 min-w-[32px] px-1 text-[11px]' : 'px-2.5'} text-center font-mono tabular-nums ${mutedCls}`
                            : isNama
                              ? `sticky z-10 ${stickyBg} ${compact ? 'left-8 min-w-[116px] max-w-[136px] px-2 text-[11px] truncate' : 'left-10 px-2.5'} font-semibold border-r ${borderCls}`
                              : 'px-2.5 text-center'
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
    </div>
  );
};
