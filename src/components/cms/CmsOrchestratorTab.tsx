import React, { useMemo, useState } from 'react';
import type {
  AgentDelegationLog,
  ApiKeySlotMetadata,
  Below100ScanSummary,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  FirebaseSyncStatus,
  OrchestratorRetryItem,
  WorkforceRosterSnapshot,
} from '../../types/erlanggaCms';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  matchCatalogItemToPost,
} from '../../data/tjktFaseFCatalog';
import { scanChaptersBelow100 } from '../../utils/cmsQaAudit';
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
  Users,
  Zap,
  Globe,
} from 'lucide-react';

interface CmsOrchestratorTabProps {
  posts: ErlanggaCmsPost[];
  activePost: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  firebaseStatus: FirebaseSyncStatus;
  keyPoolSlots: ApiKeySlotMetadata[];
  workforceRoster?: WorkforceRosterSnapshot | null;
  below100Scan?: Below100ScanSummary | null;
  updatedScoreHistory?: Record<string, { before: number; after: number }>;
  autoPilot?: boolean;
  scannedLegacyCount?: number;
  liveLogs: AgentDelegationLog[];
  historyLogs: AgentDelegationLog[];
  isRunning: boolean;
  runSummary: string | null;
  updatedChapterIds: string[];
  retryQueue?: OrchestratorRetryItem[];
  onRunCommand: (
    command: string,
    options?: {
      autoPilot?: boolean;
      includeLegacyBatch?: boolean;
      targetChapterIds?: string[];
      scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
    }
  ) => Promise<void>;
  onStopCommand?: () => void;
  onToggleCrossProviderFailover: () => void;
  onToggleAutoPilot?: () => void;
  onRefreshWorkforce?: () => void;
  onOpenChapterEditor: (postId: string) => void;
  onOpenChapterQa: (postId: string) => void;
  onOpenKeySettings: () => void;
}

const AUTO_LOOP_100_PROMPT =
  'Jalankan loop pemindaian dan perbaikan berkelanjutan untuk seluruh bab atau postingan tersimpan yang skornya masih di bawah 100/100 (termasuk skor 61, 62, 85, 89, 90, 95, maupun yang belum diaudit). Identifikasi kekurangan tiap item, delegasikan ke divisi terbaik (Visual & SVG Lab, Editor Materi & SEO, Bank Soal, atau AI QA Auditor) dengan Auto-Retry 4x lintas provider antar-putaran sampai tuntas 100/100, lalu simpan ke Firebase Firestore.';

const AUDIT_BELOW_100_PROMPT =
  'Audit & Saran Skor < 100: pindai seluruh bab dan postingan tersimpan, kelompokkan item berskor di bawah 100/100 atau yang belum diaudit, lalu tampilkan Kartu Saran Pekerjaan Prioritas beserta divisi spesialis terbaiknya.';

const EXAMPLE_COMMANDS: Array<{
  label: string;
  prompt: string;
  includeLegacy?: boolean;
  scanMode?: 'auto_loop_100' | 'audit_below_100';
}> = [
  {
    label: 'Auto-Tuntaskan Skor < 100',
    prompt: AUTO_LOOP_100_PROMPT,
    scanMode: 'auto_loop_100',
  },
  {
    label: 'Audit & Saran Skor < 100',
    prompt: AUDIT_BELOW_100_PROMPT,
    scanMode: 'audit_below_100',
  },
  {
    label: 'Mode Pabrik Konten (Auto-Pilot Fase F)',
    prompt:
      'Mode Pabrik Konten (Auto-Pilot): kerjakan semua bab yang belum dibuat di Kerangka Kurikulum Fase F (Buku 1 sampai Buku 5) melewati QC 5 Gerbang (wajib skor >= 95/100) lalu simpan ke Firebase Firestore.',
  },
  {
    label: 'Lengkapi Sisa Buku 3 Fase F',
    prompt:
      'Buatkan semua bab yang belum dibuat di Buku 3 Fase F (termasuk perbaiki Bab 9 Buku 3) lewat Alur 5 Gerbang Erlangga, lengkapi SVG dan 15 soal HOTS, lalu simpan otomatis ke Firebase Firestore.',
  },
  {
    label: 'Modernisasi Postingan Lama Blogger',
    prompt:
      'Modernisasi semua postingan lama Blogger yang sudah dipindai menjadi Standar Buku Pro 5 Gerbang tanpa mengubah URL asli, label lama, maupun tanggal terbit.',
    includeLegacy: true,
  },
  {
    label: 'Audit Kelas X + SVG + Soal',
    prompt:
      'Audit semua bab kelas X yang skornya di bawah 90, perbaiki visual SVG-nya pakai agen visual, buatkan soal baru pakai pool aktif, lalu simpan ke Firebase.',
  },
];

export const CmsOrchestratorTab: React.FC<CmsOrchestratorTabProps> = ({
  posts,
  activePost,
  settings,
  firebaseStatus,
  keyPoolSlots,
  workforceRoster,
  below100Scan,
  updatedScoreHistory = {},
  autoPilot = false,
  scannedLegacyCount = 0,
  liveLogs,
  historyLogs,
  isRunning,
  runSummary,
  updatedChapterIds,
  retryQueue = [],
  onRunCommand,
  onStopCommand,
  onToggleCrossProviderFailover,
  onToggleAutoPilot,
  onRefreshWorkforce,
  onOpenChapterEditor,
  onOpenChapterQa,
  onOpenKeySettings,
}) => {
  const [commandInput, setCommandInput] = useState(EXAMPLE_COMMANDS[0].prompt);
  const [selectedScanMode, setSelectedScanMode] = useState<
    'auto_loop_100' | 'audit_below_100' | undefined
  >(EXAMPLE_COMMANDS[0].scanMode);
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
    const cooldownSlots = keyPoolSlots.filter(
      (s) => s.configuredOnServer && s.status === 'quota_limited'
    );
    const offlineSlots = keyPoolSlots.filter(
      (s) => s.configuredOnServer && (!s.enabled || s.status === 'invalid')
    );
    const engineSet = new Set(
      (activeVerified.length > 0 ? activeVerified : usable)
        .map((s) => (s.detectedEngine || s.provider).toUpperCase())
        .filter(Boolean)
    );
    return {
      hadirCount: workforceRoster?.hadirCount ?? usable.length,
      cooldownCount: workforceRoster?.cooldownCount ?? cooldownSlots.length,
      offlineCount: workforceRoster?.offlineCount ?? offlineSlots.length,
      usableCount: usable.length,
      activeCount: activeVerified.length,
      totalConfigured: workforceRoster?.totalConfigured ?? keyPoolSlots.filter((s) => s.configuredOnServer).length,
      enginesText: Array.from(engineSet).join(', ') || 'Gemini',
    };
  }, [keyPoolSlots, workforceRoster]);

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

  const liveBelow100Scan = useMemo(
    () => scanChaptersBelow100(posts, below100Scan?.roundNumber || 1),
    [posts, below100Scan?.roundNumber]
  );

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
      await onRunCommand(
        trimmed,
        selectedScanMode ? { scanMode: selectedScanMode } : undefined
      );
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
    materi_seo: 'Divisi Editor Materi & SEO',
    visual_svg: 'Divisi Visual & SVG Lab',
    qa_bank_soal: 'Divisi Bank Soal',
    qa_auditor: 'Divisi AI QA Auditor',
    upgrade_to_100: 'Peningkatan Skor -> 100',
    fase_f_generator: 'Produksi 5-Gate Fase F',
    legacy_remaster: 'Modernisasi Blogger Lama',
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

        {/* Live Workforce Attendance Board + 4 Divisions */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-bold text-slate-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                Absensi Tim Worker API Key:
              </span>
              <span className="font-semibold text-emerald-400 tabular-nums">
                Hadir (ONLINE): {keySummary.hadirCount}
              </span>
              <span className="text-slate-700" aria-hidden="true">·</span>
              <span className="font-semibold text-amber-300 tabular-nums">
                Cooldown (429): {keySummary.cooldownCount}
              </span>
              <span className="text-slate-700" aria-hidden="true">·</span>
              <span className="font-semibold text-slate-400 tabular-nums">
                Offline: {keySummary.offlineCount}
              </span>
            </div>

            {onRefreshWorkforce && (
              <button
                type="button"
                onClick={onRefreshWorkforce}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-800 bg-slate-900 hover:bg-slate-800 text-[11px] font-medium text-slate-300 whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3 h-3 text-cyan-400" />
                Segarkan Absensi
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 text-xs">
            {(
              workforceRoster?.divisions || [
                {
                  divisionId: 'materi_seo',
                  title: 'Divisi Editor Materi & SEO',
                  subtitle: 'Narasi Erlangga 1.500–2.200 kata & CLI',
                  assignedSlots: [],
                },
                {
                  divisionId: 'visual_svg',
                  title: 'Divisi Studio Visual & SVG Lab',
                  subtitle: 'Diagram <svg> topologi responsif',
                  assignedSlots: [],
                },
                {
                  divisionId: 'qa_bank_soal',
                  title: 'Divisi Bank Soal',
                  subtitle: '15 soal HOTS (C1–C5) & pembahasan',
                  assignedSlots: [],
                },
                {
                  divisionId: 'qa_auditor',
                  title: 'Divisi AI QA Auditor',
                  subtitle: 'Sidang Redaksi cross-model (≥ 95)',
                  assignedSlots: [],
                },
              ]
            ).map((div) => (
              <div
                key={div.divisionId}
                className="rounded-lg border border-slate-800 bg-slate-900/75 p-3 space-y-1.5"
              >
                <div className="font-bold text-slate-100 text-xs">{div.title}</div>
                <div className="text-[11px] text-slate-400 leading-snug">{div.subtitle}</div>
                <div className="text-[11px] font-mono text-cyan-300 truncate pt-0.5">
                  {div.assignedSlots.length > 0
                    ? div.assignedSlots
                        .map((w) => `${w.engine}:${w.slotId.replace(/_KEY_/, '#')}`)
                        .join(', ')
                    : 'Menunggu kunci Hadir'}
                </div>
              </div>
            ))}
          </div>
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
              Klik buku untuk mengisi perintah atau jalankan Mode Pabrik Konten (Auto-Pilot)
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
                    `Buatkan semua bab yang belum dibuat di Buku ${b.bookNumber} Fase F melewati QC 5 Gerbang (wajib skor >= 95/100, SVG & 15 soal HOTS), lalu simpan ke Firebase Firestore.`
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
      </section>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="orchestrator-command" className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Perintah Bahasa Alami &amp; Pabrik Konten (5-Gate Pipeline)
          </label>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 tabular-nums">
            <span>
              Bab aktif: <strong className="text-slate-200">{activePost.meta.nomor_bab}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Postingan lama terdeteksi: <strong className="text-cyan-300">{scannedLegacyCount}</strong>
            </span>
          </div>
        </div>

        <textarea
          id="orchestrator-command"
          rows={3}
          value={commandInput}
          onChange={(e) => {
            setCommandInput(e.target.value);
            setSelectedScanMode(undefined);
          }}
          placeholder='Contoh: "Buatkan semua bab yang belum dibuat di Buku 3 Fase F lewat 5 Gerbang QC, lalu simpan ke Firebase"'
          className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none p-3.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 leading-relaxed"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium">Preset perintah:</span>
          {EXAMPLE_COMMANDS.map((ex) => {
            const isActivePreset = commandInput.trim() === ex.prompt.trim();
            return (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setCommandInput(ex.prompt);
                  setSelectedScanMode(ex.scanMode);
                }}
                className={`px-2.5 py-1 rounded-md border text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                  isActivePreset
                    ? 'border-cyan-600 bg-cyan-950/60 text-cyan-200 font-semibold'
                    : 'border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {ex.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleCrossProviderFailover}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

            {onToggleAutoPilot && (
              <button
                type="button"
                onClick={onToggleAutoPilot}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoPilot
                    ? 'border-cyan-700 bg-cyan-950/60 text-cyan-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {autoPilot ? 'Mode Paralel 2x: Aktif' : 'Mode Paralel 2x: Nonaktif'}
              </button>
            )}
          </div>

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
              type="button"
              disabled={isRunning || keySummary.totalConfigured === 0}
              onClick={() => {
                const autoPrompt =
                  'Mode Pabrik Konten (Auto-Pilot): kerjakan semua sisa bab Fase F (Buku 1 sampai Buku 5) melewati QC 5 Gerbang Erlangga (wajib >= 95/100) secara paralel & simpan ke Firebase Firestore.';
                setCommandInput(autoPrompt);
                setRunError(null);
                void onRunCommand(autoPrompt, { autoPilot: true }).catch((err: unknown) =>
                  setRunError(err instanceof Error ? err.message : 'Gagal menjalankan Auto-Pilot.')
                );
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/60 disabled:opacity-50 text-xs font-bold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Zap className="w-4 h-4 text-cyan-400" />
              Mode Pabrik Konten (Auto-Pilot)
            </button>

            {scannedLegacyCount > 0 && (
              <button
                type="button"
                disabled={isRunning || keySummary.totalConfigured === 0}
                onClick={() => {
                  const legacyPrompt =
                    'Modernisasi semua postingan lama Blogger yang sudah dipindai menjadi Standar Buku Pro 5 Gerbang tanpa mengubah URL asli, label lama, maupun tanggal terbit.';
                  setCommandInput(legacyPrompt);
                  setRunError(null);
                  void onRunCommand(legacyPrompt, {
                    autoPilot: true,
                    includeLegacyBatch: true,
                  }).catch((err: unknown) =>
                    setRunError(err instanceof Error ? err.message : 'Gagal menjalankan modernisasi massal.')
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-bold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                Modernisasi {scannedLegacyCount} Postingan Lama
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

      {/* Kartu Saran Pekerjaan Prioritas (Skor < 100/100) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Kartu Saran Pekerjaan Prioritas (Skor &lt; 100/100)
            </h3>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2 tabular-nums">
              <span>
                Perlu Perbaikan:{' '}
                <strong className={liveBelow100Scan.below100Count > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                  {liveBelow100Scan.below100Count} bab
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Tuntas 100/100:{' '}
                <strong className="text-emerald-400">
                  {liveBelow100Scan.perfectCount}/{liveBelow100Scan.totalChapters}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Belum Diaudit: <strong className="text-slate-200">{liveBelow100Scan.unauditedCount}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Putaran Aktif: <strong className="text-cyan-300">#{liveBelow100Scan.roundNumber}</strong>
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isRunning || keyPoolSlots.filter((s) => s.configuredOnServer).length === 0}
              onClick={() => {
                setCommandInput(AUDIT_BELOW_100_PROMPT);
                setSelectedScanMode('audit_below_100');
                setRunError(null);
                void onRunCommand(AUDIT_BELOW_100_PROMPT, {
                  scanMode: 'audit_below_100',
                }).catch((err: unknown) =>
                  setRunError(err instanceof Error ? err.message : 'Gagal memindai item skor < 100.')
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              Pindai &amp; Buat Saran Ulang
            </button>

            {liveBelow100Scan.below100Count > 0 && (
              <button
                type="button"
                disabled={isRunning || keySummary.totalConfigured === 0}
                onClick={() => {
                  setCommandInput(AUTO_LOOP_100_PROMPT);
                  setSelectedScanMode('auto_loop_100');
                  setRunError(null);
                  void onRunCommand(AUTO_LOOP_100_PROMPT, {
                    scanMode: 'auto_loop_100',
                  }).catch((err: unknown) =>
                    setRunError(err instanceof Error ? err.message : 'Gagal menjalankan putaran perbaikan.')
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {below100Scan || updatedChapterIds.length > 0
                  ? 'Lanjutkan Putaran Berikutnya'
                  : 'Terapkan Semua Saran & Tuntaskan (< 100)'}
              </button>
            )}
          </div>
        </div>

        {liveBelow100Scan.below100Count === 0 ? (
          <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Seluruh {liveBelow100Scan.totalChapters} bab tersimpan sudah mencapai skor sempurna 100/100 pada Audit Pro Blogger &amp; 5 Gerbang Erlangga.
            </span>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/75 max-h-[380px] overflow-y-auto">
            {liveBelow100Scan.suggestions.map((s) => (
              <div
                key={s.chapterId}
                className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
                      #{s.priorityRank}
                    </span>
                    <span className="font-bold text-white truncate">
                      {s.nomorBab} · {s.judulBab}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                    <span className={s.currentScore < 80 ? 'font-bold text-rose-400' : 'font-bold text-amber-300'}>
                      Skor {s.currentScore}/100 → Target 100/100
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400">
                      {s.unaudited ? 'Belum Diaudit' : `Pro ${s.proScore} · 5-Gate ${s.fiveGateScore}`}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="font-semibold text-cyan-300">
                      Saran: {s.recommendedDivisionLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {s.issues.slice(0, 2).join(' · ')}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isRunning || keySummary.totalConfigured === 0}
                    onClick={() => {
                      setCommandInput(s.suggestedInstruction);
                      setSelectedScanMode(undefined);
                      setRunError(null);
                      void onRunCommand(s.suggestedInstruction, {
                        targetChapterIds: [s.chapterId],
                        scanMode: 'apply_suggestion',
                      }).catch((err: unknown) =>
                        setRunError(err instanceof Error ? err.message : 'Gagal menerapkan saran perbaikan.')
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/60 disabled:opacity-50 text-[11px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Play className="w-3 h-3" />
                    Terapkan Saran &amp; Kerjakan
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChapterQa(s.chapterId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                  >
                    Cek QA
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
              {updatedPosts.map((p) => {
                const delta = updatedScoreHistory[p.id];
                return (
                  <div
                    key={p.id}
                    className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-cyan-300">{p.meta.nomor_bab}</span>
                      <span className="font-bold tabular-nums text-emerald-400">
                        {delta
                          ? `Skor ${delta.before} → ${p.last_audit_score ?? delta.after}/100`
                          : `Skor ${p.last_audit_score ?? '-'} / 100`}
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
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
