import React, { useMemo, useState } from 'react';
import type {
  ActiveEditorialRoleId,
  EditorialHandoffReport,
  EditorialHandoffStatus,
} from '../../types/erlanggaCms';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Search,
  Trash2,
} from 'lucide-react';

interface EditorialHandoffFeedPanelProps {
  handoffs: EditorialHandoffReport[];
  isBusy: boolean;
  onDiagnoseHandoff: (handoff: EditorialHandoffReport) => Promise<void>;
  onClearHandoffs: () => Promise<void>;
}

const ROLE_SHORT_LABELS: Record<ActiveEditorialRoleId, string> = {
  orchestrator: 'Kepala Agen',
  materi_seo: 'Editor Materi & SEO',
  visual_svg: 'Visual & SVG Lab',
  qa_bank_soal: 'Bank Soal',
  qa_auditor: 'AI QA Auditor',
};

const STATUS_STYLE_MAP: Record<EditorialHandoffStatus, { label: string; cls: string }> = {
  selesai: { label: 'Selesai', cls: 'text-emerald-400' },
  revisi: { label: 'Revisi', cls: 'text-amber-300' },
  kendala_fallback: { label: 'Kendala / Fallback', cls: 'text-rose-400' },
  perlu_tinjauan: { label: 'Perlu Tinjauan Lanjutan', cls: 'text-rose-300' },
};

export const EditorialHandoffFeedPanel: React.FC<EditorialHandoffFeedPanelProps> = ({
  handoffs,
  isBusy,
  onDiagnoseHandoff,
  onClearHandoffs,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'selesai' | 'revisi' | 'issues'>('all');

  const counts = useMemo(() => {
    let selesai = 0;
    let revisi = 0;
    let issues = 0;
    for (const h of handoffs) {
      if (h.status === 'selesai') selesai += 1;
      else if (h.status === 'revisi') revisi += 1;
      else issues += 1;
    }
    return { all: handoffs.length, selesai, revisi, issues };
  }, [handoffs]);

  const visibleHandoffs = useMemo(() => {
    if (filter === 'selesai') return handoffs.filter((h) => h.status === 'selesai');
    if (filter === 'revisi') return handoffs.filter((h) => h.status === 'revisi');
    if (filter === 'issues') {
      return handoffs.filter(
        (h) => h.status === 'kendala_fallback' || h.status === 'perlu_tinjauan'
      );
    }
    return handoffs;
  }, [handoffs, filter]);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Laporan Estafet Antar-Divisi (Hand-Off Log)</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span>
              Total tercatat: <strong className="text-slate-200">{counts.all}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Selesai: <strong className="text-emerald-400">{counts.selesai}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Revisi: <strong className="text-amber-300">{counts.revisi}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Kendala / Tinjauan:{' '}
              <strong className={counts.issues > 0 ? 'text-rose-400' : 'text-slate-300'}>
                {counts.issues}
              </strong>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {handoffs.length > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onClearHandoffs()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-[11px] font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              Bersihkan Log
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-[11px] font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
          >
            {collapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                Tampilkan Estafet
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                Ringkas
              </>
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {handoffs.length > 0 && (
            <div
              role="group"
              aria-label="Filter laporan estafet antar-divisi"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: 'Semua', count: counts.all },
                  { id: 'selesai', label: 'Selesai', count: counts.selesai },
                  { id: 'revisi', label: 'Revisi', count: counts.revisi },
                  { id: 'issues', label: 'Kendala & Tinjauan', count: counts.issues },
                ] as const
              ).map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                      active
                        ? 'border-cyan-500/80 bg-cyan-950/60 text-cyan-200'
                        : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className={active ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
                      ({opt.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {visibleHandoffs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/75 px-4 py-6 text-center text-xs text-slate-400">
              {handoffs.length === 0
                ? 'Belum ada laporan estafet antar-divisi. Jalankan Auto-Tuntaskan Skor < 100, produksi Fase F, atau perintah redaksi untuk melihat serah terima antar-peran secara real-time.'
                : 'Tidak ada laporan estafet pada kategori filter yang dipilih.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/75 max-h-[360px] overflow-y-auto">
              {visibleHandoffs.slice(0, 40).map((item) => {
                const statusMeta = STATUS_STYLE_MAP[item.status] || STATUS_STYLE_MAP.selesai;
                const timeStr = item.createdAtIso
                  ? new Date(item.createdAtIso).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })
                  : '';
                const m = item.metrics || {};
                const metricChunks: string[] = [];
                if (typeof m.wordCount === 'number' && m.wordCount > 0) {
                  metricChunks.push(`${m.wordCount} kata`);
                }
                if (typeof m.subBabCount === 'number' && m.subBabCount > 0) {
                  metricChunks.push(`${m.subBabCount} sub-bab`);
                }
                if (typeof m.svgValid === 'boolean') {
                  metricChunks.push(
                    m.svgValid ? `SVG valid (${m.svgCount ?? 1})` : 'SVG perlu perbaikan'
                  );
                }
                if (typeof m.mcCount === 'number') {
                  metricChunks.push(`${m.mcCount}/15 PG`);
                }
                if (typeof m.scoreBefore === 'number' && typeof m.scoreAfter === 'number') {
                  metricChunks.push(`Skor ${m.scoreBefore}→${m.scoreAfter}/100`);
                } else if (typeof m.scoreAfter === 'number') {
                  metricChunks.push(`Skor ${m.scoreAfter}/100`);
                }
                if (typeof m.revisionCycle === 'number' && m.revisionCycle > 0) {
                  metricChunks.push(`Siklus ${m.revisionCycle}/${m.maxRevisionCycles ?? 3}`);
                }

                const needsDiagnosis =
                  item.status === 'kendala_fallback' ||
                  item.status === 'perlu_tinjauan' ||
                  item.status === 'revisi';

                return (
                  <div
                    key={item.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 text-xs"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {timeStr && (
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {timeStr}
                          </span>
                        )}
                        <span className="font-semibold text-cyan-300 inline-flex items-center gap-1">
                          <span>{ROLE_SHORT_LABELS[item.fromRole] || item.fromRole}</span>
                          <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                          <span>{ROLE_SHORT_LABELS[item.toRole] || item.toRole}</span>
                        </span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className={`font-bold ${statusMeta.cls}`}>{statusMeta.label}</span>
                        {item.providerUsed && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">·</span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {item.providerUsed}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="font-semibold text-slate-100 truncate">
                        {item.chapterTitle}
                      </div>

                      <p className="text-slate-300 leading-relaxed break-words">{item.summary}</p>

                      {item.errorReason && (
                        <div className="flex items-start gap-1.5 text-[11px] text-rose-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                          <span className="break-words">{item.errorReason}</span>
                        </div>
                      )}

                      {metricChunks.length > 0 && (
                        <div className="text-[11px] text-slate-400 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5">
                          {metricChunks.map((chunk, idx) => (
                            <React.Fragment key={idx}>
                              {idx > 0 && <span className="text-slate-600" aria-hidden="true">·</span>}
                              <span>{chunk}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>

                    {needsDiagnosis && (
                      <div className="flex items-center shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void onDiagnoseHandoff(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-amber-700/70 bg-amber-950/35 hover:bg-amber-900/45 disabled:opacity-50 text-[11px] font-semibold text-amber-200 whitespace-nowrap shrink-0 transition-colors"
                        >
                          <Search className="w-3.5 h-3.5 text-amber-300" />
                          Diagnosa Masalah
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
};
