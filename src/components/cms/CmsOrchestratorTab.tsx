import React, { useMemo, useState } from 'react';
import type {
  AgentDelegationLog,
  ApiKeySlotMetadata,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  FirebaseSyncStatus,
  OrchestratorRetryItem,
} from '../../types/erlanggaCms';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  matchCatalogItemToPost,
} from '../../data/tjktFaseFCatalog';
import {
  Bot,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Wand2,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  ArrowRightLeft,
  Database,
  ExternalLink,
} from 'lucide-react';

interface CmsOrchestratorTabProps {
  posts: ErlanggaCmsPost[];
  activePost: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  firebaseStatus: FirebaseSyncStatus;
  keyPoolSlots: ApiKeySlotMetadata[];
  liveLogs: AgentDelegationLog[];
  historyLogs: AgentDelegationLog[];
  isRunning: boolean;
  runSummary: string | null;
  updatedChapterIds: string[];
  retryQueue?: OrchestratorRetryItem[];
  onRunCommand: (command: string) => Promise<void>;
  onStopCommand?: () => void;
  onToggleCrossProviderFailover: () => void;
  onOpenChapterEditor: (postId: string) => void;
  onOpenChapterQa: (postId: string) => void;
  onOpenKeySettings: () => void;
}

const EXAMPLE_COMMANDS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Lengkapi Sisa Buku 3 Fase F',
    prompt:
      'Buatkan semua bab yang belum dibuat di Buku 3 Fase F (termasuk perbaiki Bab 9 Buku 3), lengkapi diagram SVG dan 15 soal QA, lalu simpan otomatis ke Firebase Firestore.',
  },
  {
    label: 'Generate Massal Semua Sisa 45 Bab Fase F',
    prompt:
      'Baca status 45 bab Kerangka Kurikulum Fase F (Buku 1 sampai Buku 5), susun semua bab yang masih Belum dibuat secara berurutan dengan rotasi lintas provider, buat SVG + 15 soal QA, lalu simpan ke Firebase.',
  },
  {
    label: 'Audit Kelas X + SVG + Soal',
    prompt:
      'Audit semua bab kelas X yang skornya di bawah 90, perbaiki visual SVG-nya pakai agen visual, buatkan soal baru pakai pool aktif, lalu simpan ke Firebase.',
  },
  {
    label: 'Optimasi Bab Aktif + SVG Baru',
    prompt:
      'Audit bab aktif saat ini, perbaiki materi, SEO, dan contoh kasusnya, lalu perbarui diagram SVG hero.',
  },
];

export const CmsOrchestratorTab: React.FC<CmsOrchestratorTabProps> = ({
  posts,
  activePost,
  settings,
  firebaseStatus,
  keyPoolSlots,
  liveLogs,
  historyLogs,
  isRunning,
  runSummary,
  updatedChapterIds,
  retryQueue = [],
  onRunCommand,
  onStopCommand,
  onToggleCrossProviderFailover,
  onOpenChapterEditor,
  onOpenChapterQa,
  onOpenKeySettings,
}) => {
  const [commandInput, setCommandInput] = useState(EXAMPLE_COMMANDS[0].prompt);
  const [runError, setRunError] = useState<string | null>(null);

  const keySummary = useMemo(() => {
    const usable = keyPoolSlots.filter(
      (s) =>
        s.configuredOnServer &&
        s.enabled &&
        s.status !== 'invalid' &&
        s.status !== 'quota_limited'
    );
    const activeVerified = usable.filter((s) => s.status === 'active');
    const engineSet = new Set(
      (activeVerified.length > 0 ? activeVerified : usable)
        .map((s) => (s.detectedEngine || s.provider).toUpperCase())
        .filter(Boolean)
    );
    return {
      usableCount: usable.length,
      activeCount: activeVerified.length,
      totalConfigured: keyPoolSlots.filter((s) => s.configuredOnServer).length,
      enginesText: Array.from(engineSet).join(', ') || 'Gemini',
    };
  }, [keyPoolSlots]);

  const faseFProgress = useMemo(() => {
    const matchedIds = new Set<string>();
    for (const item of TJKT_FASE_F_CATALOG) {
      if (matchCatalogItemToPost(item, posts)) {
        matchedIds.add(item.id);
      }
    }
    const books = TJKT_FASE_F_BOOKS.map((book) => {
      const items = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === book.bookNumber);
      const ready = items.filter((c) => matchedIds.has(c.id)).length;
      return {
        bookNumber: book.bookNumber,
        ready,
        total: items.length,
        missing: items.length - ready,
      };
    });
    return {
      totalReady: matchedIds.size,
      totalCatalog: TJKT_FASE_F_CATALOG.length,
      books,
    };
  }, [posts]);

  const combinedLogs = useMemo(() => {
    const seenIds = new Set<string>();
    const out: AgentDelegationLog[] = [];
    for (const l of liveLogs) {
      if (!seenIds.has(l.id)) {
        seenIds.add(l.id);
        out.push(l);
      }
    }
    for (const l of historyLogs) {
      if (!seenIds.has(l.id)) {
        seenIds.add(l.id);
        out.push(l);
      }
    }
    return out.slice(0, 120);
  }, [liveLogs, historyLogs]);

  const updatedPosts = useMemo(
    () => posts.filter((p) => updatedChapterIds.includes(p.id)),
    [posts, updatedChapterIds]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandInput.trim();
    if (trimmed.length < 4 || isRunning) return;
    setRunError(null);
    try {
      await onRunCommand(trimmed);
    } catch (err: unknown) {
      setRunError(err instanceof Error ? err.message : 'Gagal menjalankan Kepala Agen AI CMS.');
    }
  };

  const handleRetryQueueRun = async () => {
    if (retryQueue.length === 0 || isRunning) return;
    const targets = retryQueue
      .map((item) =>
        item.bookNumber ? `Bab ${item.nomorBab.replace(/\D+/g, '')} Buku ${item.bookNumber}` : item.title
      )
      .join(', ');
    const retryPrompt = `Coba ulang khusus antrean gagal berikut dan simpan ke Firebase Firestore: ${targets}`;
    setCommandInput(retryPrompt);
    setRunError(null);
    try {
      await onRunCommand(retryPrompt);
    } catch (err: unknown) {
      setRunError(err instanceof Error ? err.message : 'Gagal menjalankan ulang Antrean Ulang.');
    }
  };

  const statusMetaMap: Record<
    AgentDelegationLog['status'],
    { label: string; cls: string }
  > = {
    running: { label: 'Berjalan', cls: 'text-cyan-300' },
    success: { label: 'Selesai', cls: 'text-emerald-400' },
    failover: { label: 'Auto-Failover', cls: 'text-amber-300' },
    error: { label: 'Gagal', cls: 'text-rose-400' },
    skipped: { label: 'Dilewati', cls: 'text-slate-400' },
  };

  const roleLabelMap: Record<string, string> = {
    orchestrator: 'Kepala Agen (Orchestrator)',
    materi_seo: 'Agen Materi & SEO',
    visual_svg: 'Agen Visual & SVG Lab',
    qa_bank_soal: 'Agen QA Auditor & Bank Soal',
    fase_f_generator: 'Agen Generator Fase F',
    system: 'Sistem Firestore',
  };

  return (
    <div className="space-y-6">
      {/* Header & Smart Pool Telemetry */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400" />
              Kepala Agen AI CMS (Master Orchestrator)
            </h2>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              <span>
                Smart Key Pool:{' '}
                <strong className="text-cyan-300 tabular-nums">
                  {keySummary.usableCount}/{keySummary.totalConfigured} kunci siap ({keySummary.enginesText})
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Auto-Retry 4x Lintas Provider + Jeda Aman 2,5d</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  firebaseStatus.activeSource === 'firestore'
                    ? 'text-emerald-400 font-semibold'
                    : 'text-amber-400 font-semibold'
                }
              >
                {firebaseStatus.activeSource === 'firestore'
                  ? 'Auto-Simpan ke Firebase Firestore'
                  : 'Simpan ke Cache Lokal (Login Firebase untuk Cloud Sync)'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenKeySettings}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0"
          >
            Kelola Pool 28 API Key
          </button>
        </div>

        {/* Fase F 5-Book · 45-Chapter Direct Visibility Strip */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Status Kerangka Kurikulum Fase F (5 Buku · 45 Bab):{' '}
              <span className="text-cyan-300 tabular-nums">
                {faseFProgress.totalReady}/{faseFProgress.totalCatalog} siap
              </span>
            </span>
            <span className="text-[11px] text-slate-400">
              Klik buku di bawah untuk mengisi prompt susun otomatis
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {faseFProgress.books.map((b) => (
              <button
                key={b.bookNumber}
                type="button"
                disabled={isRunning}
                onClick={() =>
                  setCommandInput(
                    `Buatkan semua bab yang belum dibuat di Buku ${b.bookNumber} Fase F (lengkap Materi + Diagram SVG + 15 Soal QA), lalu simpan ke Firebase Firestore.`
                  )
                }
                className="rounded-lg border border-slate-800 bg-slate-900/80 hover:border-cyan-700 hover:bg-slate-900 px-3 py-2 text-left transition-colors disabled:opacity-50"
              >
                <div className="font-bold text-slate-200">Buku {b.bookNumber}</div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {b.ready}/{b.total} bab {b.missing > 0 ? `(sisa ${b.missing})` : '✓'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Agents Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <div className="font-bold text-cyan-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Agen Materi &amp; SEO
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Menyusun bab baru Fase F, uraian HTML semantik, studi kasus TJKT, dan SEO dengan 4x auto-retry lintas provider.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5" />
              Agen Visual &amp; SVG Lab
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Merakit diagram topologi/konsep vektor &lt;svg&gt; adaptif Dark/Light Mode &amp; menyaring keamanan markup otomatis.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <div className="font-bold text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Agen QA Auditor &amp; Bank Soal
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Menyusun paket 15+ soal evaluasi (10 PG, 5 Esai berubrik, 2 Proyek) &amp; mengaudit skor kelayakan 0–100 sebelum simpan.
            </p>
          </div>
        </div>
      </section>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="orchestrator-command" className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Perintah Bahasa Alami untuk Kepala Agen
          </label>
          <span className="text-[11px] text-slate-400 tabular-nums">
            Bab aktif: <strong className="text-slate-200">{activePost.meta.nomor_bab}</strong> · Total {posts.length} bab di workspace
          </span>
        </div>

        <textarea
          id="orchestrator-command"
          rows={3}
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder='Contoh: "Buatkan semua bab yang belum dibuat di Buku 3 Fase F, atau generate ulang Bab 9 Buku 3 lalu simpan ke Firebase"'
          className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none p-3.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 leading-relaxed"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium">Contoh perintah:</span>
          {EXAMPLE_COMMANDS.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setCommandInput(ex.prompt)}
              className="px-2.5 py-1 rounded-md border border-slate-800 bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onToggleCrossProviderFailover}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              settings.allowCrossProviderFailover !== false
                ? 'border-emerald-800 bg-emerald-950/40 text-emerald-300'
                : 'border-slate-800 bg-slate-950 text-slate-400'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            {settings.allowCrossProviderFailover !== false
              ? 'Auto-Failover Lintas Provider: Aktif'
              : 'Auto-Failover Lintas Provider: Nonaktif'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {isRunning && onStopCommand && (
              <button
                type="button"
                onClick={onStopCommand}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-rose-700/70 bg-rose-950/60 hover:bg-rose-900/60 text-xs font-bold text-rose-200 whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Hentikan Eksekusi
              </button>
            )}

            <button
              type="submit"
              disabled={isRunning || commandInput.trim().length < 4 || keySummary.totalConfigured === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Kepala Agen Sedang Bekerja...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Eksekusi Perintah Multi-Agen
                </>
              )}
            </button>
          </div>
        </div>

        {keySummary.totalConfigured === 0 && (
          <div className="rounded-lg border border-amber-800/60 bg-amber-950/40 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Belum ada API Key aktif di Secrets server. Tambahkan minimal satu key di Settings &gt; Secrets AI Studio.
            </span>
          </div>
        )}

        {runError && (
          <div className="rounded-lg border border-rose-800/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{runError}</span>
          </div>
        )}

        {runSummary && (
          <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{runSummary}</span>
          </div>
        )}

        {retryQueue.length > 0 && (
          <div className="rounded-lg border border-amber-800/70 bg-amber-950/35 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-amber-200">
                Antrean Ulang (Retry Queue · {retryQueue.length} bab tertunda)
              </div>
              <div className="text-amber-300/90">
                {retryQueue
                  .map((r) => `Buku ${r.bookNumber || '-'} ${r.nomorBab}: ${r.title}`)
                  .join(' | ')}
              </div>
            </div>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => void handleRetryQueueRun()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Jalankan Ulang Antrean Gagal
            </button>
          </div>
        )}
      </form>

      {/* Live Delegation Activity Log + Updated Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              Log Aktivitas Delegasi &amp; Rotasi Kunci
            </h3>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {combinedLogs.length} entri tercatat
            </span>
          </div>

          {combinedLogs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/60 p-8 text-center text-xs text-slate-400">
              Belum ada log aktivitas delegasi. Jalankan perintah di atas untuk melihat Kepala Agen memecah tugas dan memutar API key secara langsung.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/75 max-h-[520px] overflow-y-auto">
              {combinedLogs.map((log) => {
                const st = statusMetaMap[log.status] || statusMetaMap.success;
                return (
                  <div key={log.id} className="p-3.5 space-y-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-bold ${st.cls}`}>{st.label}</span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-200">
                          {roleLabelMap[log.agentRole] || log.agentRole}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-cyan-300">
                          {log.keySlotId}
                        </span>
                      </div>
                      {log.timestampIso && (
                        <span className="text-[10px] text-slate-500 tabular-nums">
                          {new Date(log.timestampIso).toLocaleTimeString('id-ID')}
                        </span>
                      )}
                    </div>
                    {log.chapterTitle && (
                      <div className="text-[11px] font-medium text-slate-300">
                        Target: {log.chapterTitle}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400 leading-relaxed">{log.detail}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">Bab Diperbarui pada Sesi Ini</h3>
            <p className="text-[11px] text-slate-400">
              Setiap bab yang diperbarui sub-agen otomatis disimpan ke Firestore (jika terhubung) dan cache lokal.
            </p>
          </div>

          {updatedPosts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-500">
              Belum ada bab yang dimodifikasi pada sesi agen ini.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
              {updatedPosts.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-cyan-300">{p.meta.nomor_bab}</span>
                    <span className="font-bold tabular-nums text-emerald-400">
                      Skor {p.last_audit_score ?? '-'} / 100
                    </span>
                  </div>
                  <div className="font-bold text-white line-clamp-2">{p.meta.judul_bab}</div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenChapterEditor(p.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200"
                    >
                      Editor
                      <ExternalLink className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChapterQa(p.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-cyan-800 bg-cyan-950/40 hover:bg-cyan-900/50 text-[11px] font-semibold text-cyan-200"
                    >
                      Cek QA
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
