import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Edit3,
  Layers,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import type { ErlanggaCmsPost } from '../../types/erlanggaCms';
import { auditFaseEBab1To7 } from '../../data/tjktFaseECatalog';

export interface FaseESyncProgress {
  running: boolean;
  current: number;
  total: number;
  currentTitle: string;
  updated: number;
  skipped: number;
  failed: number;
  message?: string;
}

interface FaseECatalogPanelProps {
  posts: ErlanggaCmsPost[];
  firebaseConnected: boolean;
  syncProgress?: FaseESyncProgress | null;
  onSyncFaseEBab1To7: (chapterIds?: string[], options?: { forceSync?: boolean }) => Promise<void>;
  onEnqueueFaseEBab1To7?: () => Promise<void>;
  onOpenEditor: (postId: string) => void;
  onOpenQaAuditor: (postId: string) => void;
}

export const FaseECatalogPanel: React.FC<FaseECatalogPanelProps> = ({
  posts,
  firebaseConnected,
  syncProgress = null,
  onSyncFaseEBab1To7,
  onEnqueueFaseEBab1To7,
  onOpenEditor,
  onOpenQaAuditor,
}) => {
  const [busyChapterId, setBusyChapterId] = useState<string | null>(null);
  const [isQueueing, setIsQueueing] = useState(false);

  const audit = useMemo(() => auditFaseEBab1To7(posts), [posts]);

  const isSyncRunning = Boolean(syncProgress?.running);

  const handleSyncSingle = async (chapterId: string, forceSync = false) => {
    setBusyChapterId(chapterId);
    try {
      await onSyncFaseEBab1To7([chapterId], { forceSync });
    } finally {
      setBusyChapterId(null);
    }
  };

  const handleEnqueueAll = async () => {
    if (!onEnqueueFaseEBab1To7) return;
    setIsQueueing(true);
    try {
      await onEnqueueFaseEBab1To7();
    } finally {
      setIsQueueing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Non-Destructive Control Bar */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-400">
              KURIKULUM MERDEKA · FASE E (KELAS X) · 7 PILAR ACUAN
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
              Audit &amp; Kelengkapan Bab 1 – Bab 7 Dasar-Dasar TJKT
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
              Menyusun, mengaudit, dan melengkapi Bab 1 hingga Bab 7 sesuai standar 5 Gerbang (3–5 sub-bab,
              1.500–2.500 kata, tabel, blok CLI/kode, diagram SVG, dan 15 PG 5 C1–C2 / 6 C3–C4 / 4 C5) secara{' '}
              <strong className="text-emerald-300">non-destruktif</strong>. Seluruh bab lama, ID/URL Blogger
              tersinkron, Bab 8–11 Fase E, serta Buku Fase F &amp; KKA tetap terjaga utuh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isSyncRunning}
              onClick={() =>
                void onSyncFaseEBab1To7(undefined, {
                  forceSync: audit.tuntas100Count === audit.totalTarget,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Database className={`w-3.5 h-3.5 ${isSyncRunning ? 'animate-pulse' : ''}`} />
              {isSyncRunning
                ? `Menyinkronkan (${syncProgress?.current ?? 0}/${syncProgress?.total ?? 7})...`
                : audit.needsUpgradeCount + audit.missingCount > 0
                ? `Lengkapi & Simpan Bab 1–7 (${audit.needsUpgradeCount + audit.missingCount} Bab)`
                : firebaseConnected
                ? 'Sinkronkan Ulang Bab 1–7 ke Firestore'
                : 'Simpan & Verifikasi Bab 1–7'}
            </button>

            {onEnqueueFaseEBab1To7 && audit.needsUpgradeCount + audit.missingCount > 0 && (
              <button
                type="button"
                disabled={isQueueing || isSyncRunning}
                onClick={() => void handleEnqueueAll()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[40px] rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/50 disabled:opacity-50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isQueueing ? 'animate-spin' : ''}`} />
                {isQueueing ? 'Menjadwalkan...' : 'Antrekan ke AI (Smart Key Pool)'}
              </button>
            )}
          </div>
        </div>

        {/* Metrics Strip (Zero Static Pills) */}
        <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums">
          <span className="text-slate-300">
            Tuntas 100/100:{' '}
            <strong
              className={
                audit.tuntas100Count === audit.totalTarget ? 'text-emerald-400' : 'text-amber-300'
              }
            >
              {audit.tuntas100Count}/{audit.totalTarget} Bab
            </strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="text-slate-300">
            Pilar Kurikulum Tercakup:{' '}
            <strong
              className={
                audit.coveredPillarsCount === audit.totalPillars ? 'text-emerald-400' : 'text-amber-300'
              }
            >
              {audit.coveredPillarsCount}/{audit.totalPillars} Pilar
            </strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="text-slate-300">
            Bab Tersinkron Blogger Dilindungi:{' '}
            <strong className="text-cyan-300">{audit.syncedProtectedCount}</strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="text-slate-300">
            Bab Fase E Lainnya (Bab 8–11) Utuh:{' '}
            <strong className="text-white">{audit.preservedExtraFaseECount}</strong>
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className={firebaseConnected ? 'text-emerald-400 font-medium' : 'text-amber-300'}>
            {firebaseConnected
              ? 'Firestore eco-pilot-22w8r Terhubung'
              : 'Mode Cache Lokal (Login Pemilik untuk Sinkron Firestore)'}
          </span>
        </div>

        {/* Live Progress Banner */}
        {syncProgress && (syncProgress.running || syncProgress.message) && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/90 px-4 py-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-200 font-medium min-w-0">
                <RefreshCw
                  className={`w-3.5 h-3.5 text-emerald-400 shrink-0 ${
                    syncProgress.running ? 'animate-spin' : ''
                  }`}
                />
                <span className="truncate">
                  {syncProgress.running
                    ? `Memproses ${syncProgress.current}/${syncProgress.total}: ${syncProgress.currentTitle}`
                    : syncProgress.message}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                Diperbarui {syncProgress.updated} · Utuh {syncProgress.skipped}
                {syncProgress.failed > 0 ? ` · Gagal ${syncProgress.failed}` : ''}
              </span>
            </div>
            {syncProgress.total > 0 && (
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((syncProgress.current / syncProgress.total) * 100)
                    )}%`,
                  }}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Peta 7 Pilar Kurikulum Dasar-Dasar TJKT Fase E */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Peta 7 Pilar Materi Acuan Dasar-Dasar TJKT (Fase E — Kelas X)
          </h4>
          <span className="text-xs text-slate-400 tabular-nums">
            {audit.coveredPillarsCount}/{audit.totalPillars} pilar terverifikasi penuh
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {audit.pillarReports.map((pr, idx) => {
            const isCovered = pr.status === 'tercakup';
            const isPartial = pr.status === 'parsial';
            return (
              <div
                key={pr.pillar.id}
                className="rounded-lg border border-slate-800/90 bg-slate-950/75 p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      PILAR 0{idx + 1}
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">
                      {pr.pillar.title}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      isCovered
                        ? 'text-emerald-400'
                        : isPartial
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {isCovered ? 'Tercakup' : isPartial ? 'Parsial' : 'Belum'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {pr.pillar.description}
                </p>

                <div className="pt-1.5 border-t border-slate-800/70 text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-cyan-300 font-medium">
                    Bab: {pr.matchedChapterLabels.length > 0 ? pr.matchedChapterLabels.join(', ') : '—'}
                  </span>
                  {pr.missingTopicLabels.length > 0 && (
                    <span className="text-amber-300">
                      · Celah: {pr.missingTopicLabels.join('; ')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daftar Berurutan Bab 1 - Bab 7 */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Status Audit &amp; Kelengkapan Berurutan (Bab 1 – Bab 7)
          </h4>
          <span className="text-xs text-slate-400">
            Standar: 3–5 Sub-Bab · 1.500–2.500 Kata · Tabel · CLI · SVG · 15 PG (5/6/4)
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {audit.chapterReports.map((item) => {
            const isPerfect = item.status === 'tuntas_100';
            const isMissing = item.status === 'belum_ada';
            const isBusy = busyChapterId === item.blueprint.id || isSyncRunning;
            const scoreClass =
              item.effectiveScore >= 100
                ? 'text-emerald-400'
                : item.effectiveScore >= 85
                ? 'text-amber-300'
                : 'text-rose-400';

            return (
              <div
                key={item.blueprint.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-900/60 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-mono font-bold text-cyan-300">
                      {item.blueprint.nomorBab}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className={`font-bold tabular-nums ${scoreClass}`}>
                      Skor {item.effectiveScore}/100
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        isPerfect
                          ? 'text-emerald-400'
                          : isMissing
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {isPerfect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tuntas 5 Gerbang
                        </>
                      ) : isMissing ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Belum Tersimpan
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Perlu Penguatan
                        </>
                      )}
                    </span>

                    {item.isBloggerSynced && (
                      <>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                          <Lock className="w-3 h-3" />
                          Tersinkron Blogger (URL Dilindungi)
                        </span>
                      </>
                    )}
                  </div>

                  <div className="text-sm font-bold text-white leading-snug">
                    {item.matchedPost?.meta.judul_bab || item.blueprint.title}
                  </div>

                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                    <span>{item.wordCount.toLocaleString('id-ID')} kata</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.subBabCount} sub-bab</span>
                    <span aria-hidden="true">·</span>
                    <span className={item.hasTable ? 'text-slate-300' : 'text-amber-300'}>
                      Tabel {item.hasTable ? 'OK' : 'Belum'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={item.hasCode ? 'text-slate-300' : 'text-amber-300'}>
                      Kode CLI {item.hasCode ? 'OK' : 'Belum'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={item.validSvgCount >= 2 ? 'text-slate-300' : 'text-amber-300'}>
                      {item.validSvgCount} SVG
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={item.pgCount >= 15 ? 'text-slate-300' : 'text-amber-300'}>
                      {item.pgCount}/15 PG · {item.esaiCount} Esai
                    </span>
                  </div>

                  {item.missingChecks.length > 0 && (
                    <div className="text-[11px] text-amber-300/90 leading-relaxed">
                      Celah terdeteksi: {item.missingChecks.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(!isPerfect || firebaseConnected) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSyncSingle(item.blueprint.id, isPerfect)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 ${
                        isPerfect
                          ? 'border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      {busyChapterId === item.blueprint.id
                        ? 'Menyimpan...'
                        : isPerfect
                        ? 'Sinkron Firestore'
                        : 'Lengkapi 100/100'}
                    </button>
                  )}

                  {item.matchedPost && (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenQaAuditor(item.matchedPost!.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Audit QA
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenEditor(item.matchedPost!.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                        Edit
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
