import React, { useMemo } from 'react';
import type { ErlanggaCmsPost, FiveGateQcReport } from '../../types/erlanggaCms';
import { evaluateFiveGateQc } from '../../utils/cmsQaAudit';
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  GitCompare,
  Sparkles,
} from 'lucide-react';

interface FiveGateQcCardProps {
  post: ErlanggaCmsPost;
  isRunning?: boolean;
  onRunFiveGateQc?: (post: ErlanggaCmsPost) => Promise<void>;
  onOpenLegacyDiff?: (post: ErlanggaCmsPost) => void;
}

export const FiveGateQcCard: React.FC<FiveGateQcCardProps> = ({
  post,
  isRunning = false,
  onRunFiveGateQc,
  onOpenLegacyDiff,
}) => {
  const qcReport: FiveGateQcReport = useMemo(() => {
    const stored = post.last_audit_report?.fiveGateQc;
    const live = evaluateFiveGateQc(post, {
      revisionCyclesUsed: stored?.revisionCyclesUsed ?? 0,
      writerEngine: stored?.writerEngine,
      writerSlotId: stored?.writerSlotId,
      auditorEngine: stored?.auditorEngine,
      auditorSlotId: stored?.auditorSlotId,
      editorialNotes: stored?.editorialNotes,
    });
    return live;
  }, [post]);

  const legacySnapshot = post.last_audit_report?.legacySnapshot;
  const passedEditorial = qcReport.totalScore >= 95;

  const breakdownItems = [
    {
      key: 'akurasiTeknis',
      label: '1. Akurasi Teknis (CLI/Topologi/Konsep)',
      score: qcReport.breakdown.akurasiTeknis,
      max: 25,
    },
    {
      key: 'pedagogiErlangga',
      label: '2. Pedagogi Erlangga (Apersepsi/Tabel/Rangkuman)',
      score: qcReport.breakdown.pedagogiErlangga,
      max: 20,
    },
    {
      key: 'validitasSvg',
      label: '3. Validitas Diagram SVG Responsif',
      score: qcReport.breakdown.validitasSvg,
      max: 20,
    },
    {
      key: 'bahasaHtml',
      label: '4. Bahasa Baku & HTML Semantik Bersih',
      score: qcReport.breakdown.bahasaHtml,
      max: 15,
    },
    {
      key: 'kualitasSoal',
      label: '5. Kualitas 15 Soal HOTS & Pembahasan',
      score: qcReport.breakdown.kualitasSoal,
      max: 20,
    },
  ];

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="text-sm font-bold text-white">
              Kartu Rapor QC 5 Gerbang (Standar Buku Teks Erlangga)
            </h3>
            <span
              className={`text-xs font-bold ${
                passedEditorial ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {passedEditorial ? 'Lolos Terbit (≥ 95)' : 'Revisi Redaksi (< 95)'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 tabular-nums">
            <span>
              Panjang: <strong className="text-slate-200">{qcReport.wordCount} kata</strong> (target 1.500–2.200)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Bank Soal: <strong className="text-slate-200">{qcReport.mcCount}/15 PG</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              CLI: <strong className={qcReport.hasCliBlock ? 'text-emerald-400' : 'text-rose-400'}>{qcReport.hasCliBlock ? 'Ada' : 'Belum'}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Tabel: <strong className={qcReport.hasComparisonTable ? 'text-emerald-400' : 'text-rose-400'}>{qcReport.hasComparisonTable ? 'Ada' : 'Belum'}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              SVG: <strong className={qcReport.hasValidSvg ? 'text-emerald-400' : 'text-rose-400'}>{qcReport.hasValidSvg ? 'Valid' : 'Belum'}</strong>
            </span>
            {qcReport.auditorEngine && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-cyan-300">
                  Auditor Cross-Model: {qcReport.auditorEngine.toUpperCase()} ({qcReport.auditorSlotId})
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Skor Sidang Redaksi
            </div>
            <div className="flex items-baseline justify-end gap-1">
              <span
                className={`font-display text-2xl font-extrabold tabular-nums ${
                  passedEditorial ? 'text-emerald-400' : qcReport.totalScore >= 80 ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {qcReport.totalScore}
              </span>
              <span className="text-xs text-slate-500 font-semibold">/100</span>
            </div>
          </div>

          {legacySnapshot && onOpenLegacyDiff && (
            <button
              type="button"
              onClick={() => onOpenLegacyDiff(post)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
            >
              <GitCompare className="w-3.5 h-3.5" />
              Split Diff ({legacySnapshot.originalScore} → {qcReport.totalScore})
            </button>
          )}

          {onRunFiveGateQc && (
            <button
              type="button"
              disabled={isRunning}
              onClick={() => void onRunFiveGateQc(post)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Menjalankan QC 5 Gerbang...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  {passedEditorial ? 'Audit Ulang 5 Gerbang' : 'Revisi Redaksi Otomatis (≥95)'}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 5 Breakdown Scores + 5 Gate Status */}
      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Rincian 5 Aspek Penilaian (Total 100 Poin)
          </div>
          <div className="space-y-2.5">
            {breakdownItems.map((item) => {
              const pct = Math.min(100, Math.round((item.score / item.max) * 100));
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      {item.score}/{item.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 90 ? 'bg-emerald-500' : pct >= 70 ? 'bg-amber-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Status Alur 5 Gerbang Penerbitan
          </div>
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/60">
            {qcReport.gates.map((g) => (
              <div key={g.gate} className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2 min-w-0">
                  {g.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-100">
                      Gerbang {g.gate} — {g.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{g.detail}</div>
                  </div>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0 ${
                    g.passed ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {g.scoreLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {qcReport.editorialNotes.length > 0 && !passedEditorial && (
        <div className="px-5 py-3 border-t border-slate-800 bg-amber-950/20 text-[11px] text-amber-200 flex flex-wrap items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            <strong>Catatan Redaksi:</strong> {qcReport.editorialNotes.slice(0, 3).join(' · ')}
          </span>
        </div>
      )}
    </section>
  );
};
