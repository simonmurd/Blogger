import React, { useMemo, useState } from 'react';
import type {
  AgentChatQuickAction,
  AgentConversationMessage,
  AgentDelegationLog,
  AgentQueueControlState,
  AgentQueueJob,
  ApiKeySlotMetadata,
  Below100ScanSummary,
  CmsConnectionSettings,
  DivisionProgressState,
  EditorialDivisionId,
  EditorialHandoffReport,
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
  AgentConversationPanel,
  type PresetCommandOption,
} from './AgentConversationPanel';
import { AgentBackgroundQueuePanel } from './AgentBackgroundQueuePanel';
import { DivisionProgressPanel } from './DivisionProgressPanel';
import { EditorialHandoffFeedPanel } from './EditorialHandoffFeedPanel';
import {
  Bot,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Wand2,
  BookOpen,
  CheckCircle2,
  Database,
  ExternalLink,
  Users,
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
  sessionRepairedIds?: string[];
  sessionAuditedIds?: string[];
  retryQueue?: OrchestratorRetryItem[];
  // Conversational Assistant, Multi-Agent Newsroom & Background Queue props
  conversationMessages: AgentConversationMessage[];
  editorialHandoffs: EditorialHandoffReport[];
  divisionProgress: DivisionProgressState[];
  isChatting: boolean;
  queueJobs: AgentQueueJob[];
  queueControl: AgentQueueControlState;
  cronSecretConfigured: boolean;
  isProcessingBatch: boolean;
  isSyncingQueue: boolean;
  onSendChat: (text: string, targetRole?: EditorialDivisionId) => Promise<void>;
  onQuickAction: (action: AgentChatQuickAction) => Promise<void>;
  onClearConversation: () => Promise<void>;
  onClearHandoffs: () => Promise<void>;
  onPauseQueue: () => Promise<void>;
  onResumeQueue: () => Promise<void>;
  onProcessOneBatch: () => Promise<void>;
  onEnqueueBelow100: () => Promise<void>;
  onEnqueueKkaFaseF?: () => Promise<void>;
  onEnqueueDasarTjktFaseE?: () => Promise<void>;
  onEnqueueKkaUmumFaseF?: () => Promise<void>;
  onEnqueueChapter: (chapterId: string, instruction: string) => Promise<void>;
  onRefreshAndRecoverQueue: () => Promise<void>;
  onRemoveQueueJob: (jobId: string) => Promise<void>;
  onClearDoneQueueJobs: () => Promise<void>;
  onRunCommand: (
    command: string,
    options?: {
      autoPilot?: boolean;
      includeLegacyBatch?: boolean;
      legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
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

const PRESET_OPTIONS: PresetCommandOption[] = [
  {
    label: 'Diagnosa: Kenapa Bab Belum 100?',
    prompt:
      'Diagnosa masalah terukur untuk bab berskor < 100/100, kendala estafet antar-divisi, atau kegagalan terbaru di database saat ini.',
    kind: 'question',
  },
  {
    label: 'Tanya: Analisis Skor < 100 & Prioritas',
    prompt:
      'Analisis kondisi seluruh bab di database saat ini: mana saja yang skornya < 100, belum diaudit, atau kurang SVG, dan sarankan urutan prioritas perbaikan terbaik hari ini.',
    kind: 'question',
  },
  {
    label: 'Tanya: Status API Key & Antrean',
    prompt:
      'Bagaimana status ketersediaan pool API key saat ini, progres Fase F, dan kondisi antrean latar belakang?',
    kind: 'question',
  },
  {
    label: 'Auto-Tuntaskan Skor < 100',
    prompt: AUTO_LOOP_100_PROMPT,
    kind: 'command',
    scanMode: 'auto_loop_100',
  },
  {
    label: 'Audit & Saran Skor < 100',
    prompt: AUDIT_BELOW_100_PROMPT,
    kind: 'command',
    scanMode: 'audit_below_100',
  },
  {
    label: 'Produksi Buku KKA Fase F Umum (6 Bab)',
    prompt:
      'Kerjakan seluruh 6 bab yang belum dibuat di Buku 8 (Buku KKA Fase F - Versi Umum SMA/MA/SMK/MAK: Berpikir Komputasional & Prediksi, Literasi Digital & Kolaborasi Manusia-KA, Algoritma OOP/Engineering/IoT, Analisis Data/Encoding/Basis Data/Big Data, Pemrograman KA/ML/NLP/LLM, serta Literasi & Etika KA) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok kode Python/SQL/IoT/AI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.',
    kind: 'command',
  },
  {
    label: 'Produksi Buku Dasar-Dasar TJKT Fase E (7 Bab)',
    prompt:
      'Kerjakan seluruh 7 bab yang belum dibuat di Buku 7 (Buku Dasar-Dasar TJKT Fase E - Kelas X Kurikulum Merdeka: Proses Bisnis & Perencanaan, Perkembangan Teknologi, Perangkat Keras & Data Center, Pengalamatan TCP/IP & Keamanan, Alat Ukur, K3LH & 5R, serta Profesi & Kewirausahaan) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok CLI/SOP <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.',
    kind: 'command',
  },
  {
    label: 'Produksi Buku KKA Fase F - TKJ (14 Bab)',
    prompt:
      'Kerjakan seluruh 14 bab yang belum dibuat di Buku 6 (Buku KKA Fase F - TKJ: Koding dan Kecerdasan Artifisial) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, blok kode Python/SQL/CLI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore dan perbarui Kartu Saran Pekerjaan Prioritas.',
    kind: 'command',
  },
  {
    label: 'Mode Pabrik Konten (Auto-Pilot Fase F)',
    prompt:
      'Mode Pabrik Konten (Auto-Pilot): kerjakan semua bab yang belum dibuat di Kerangka Kurikulum Fase F (Buku 1 sampai Buku 6, termasuk Buku KKA Fase F - TKJ 14 Bab) melewati QC 5 Gerbang (wajib skor >= 95/100) lalu simpan ke Firebase Firestore.',
    kind: 'command',
  },
  {
    label: 'Lengkapi Sisa Buku 3 Fase F',
    prompt:
      'Buatkan semua bab yang belum dibuat di Buku 3 Fase F (termasuk perbaiki Bab 9 Buku 3) lewat Alur 5 Gerbang Erlangga, lengkapi SVG dan 15 soal HOTS, lalu simpan otomatis ke Firebase Firestore.',
    kind: 'command',
  },
  {
    label: 'Arsip Blogger -> Postingan Baru',
    prompt:
      'Tarik arsip postingan lama Blogger yang sudah dipindai lalu produksi menjadi POSTINGAN BARU standar Buku Pro 5 Gerbang (3–5 sub-bab, SVG kontekstual, 15 soal HOTS) tanpa mengubah atau menghapus postingan lama di Blogger.',
    kind: 'command',
    includeLegacy: true,
  },
  {
    label: 'Audit Kelas X + SVG + Soal',
    prompt:
      'Audit semua bab kelas X yang skornya di bawah 90, perbaiki visual SVG-nya pakai agen visual, buatkan soal baru pakai pool aktif, lalu simpan ke Firebase.',
    kind: 'command',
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
  sessionRepairedIds = [],
  sessionAuditedIds = [],
  retryQueue = [],
  conversationMessages,
  editorialHandoffs,
  divisionProgress,
  isChatting,
  queueJobs,
  queueControl,
  cronSecretConfigured,
  isProcessingBatch,
  isSyncingQueue,
  onSendChat,
  onQuickAction,
  onClearConversation,
  onClearHandoffs,
  onPauseQueue,
  onResumeQueue,
  onProcessOneBatch,
  onEnqueueBelow100,
  onEnqueueKkaFaseF,
  onEnqueueDasarTjktFaseE,
  onEnqueueKkaUmumFaseF,
  onEnqueueChapter,
  onRefreshAndRecoverQueue,
  onRemoveQueueJob,
  onClearDoneQueueJobs,
  onRunCommand,
  onStopCommand,
  onToggleCrossProviderFailover,
  onToggleAutoPilot,
  onRefreshWorkforce,
  onOpenChapterEditor,
  onOpenChapterQa,
  onOpenKeySettings,
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [selectedTargetRole, setSelectedTargetRole] = useState<EditorialDivisionId>('all_redaksi');
  const [below100Filter, setBelow100Filter] = useState<
    'all' | 'audited_or_repaired' | 'unaudited' | 'ready_95'
  >('all');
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
      totalConfigured:
        workforceRoster?.totalConfigured ??
        keyPoolSlots.filter((s) => s.configuredOnServer).length,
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
    () =>
      scanChaptersBelow100(posts, below100Scan?.roundNumber || 1, {
        repairedInSessionIds: sessionRepairedIds,
        auditedInSessionIds: sessionAuditedIds,
      }),
    [posts, below100Scan?.roundNumber, sessionRepairedIds, sessionAuditedIds]
  );

  const filteredBelow100Suggestions = useMemo(() => {
    if (below100Filter === 'audited_or_repaired') {
      return liveBelow100Scan.suggestions.filter((s) => s.processStatus !== 'unaudited');
    }
    if (below100Filter === 'unaudited') {
      return liveBelow100Scan.suggestions.filter((s) => s.processStatus === 'unaudited');
    }
    if (below100Filter === 'ready_95') {
      return liveBelow100Scan.suggestions.filter((s) => s.currentScore >= 95);
    }
    return liveBelow100Scan.suggestions;
  }, [below100Filter, liveBelow100Scan.suggestions]);

  const updatedPosts = useMemo(
    () => posts.filter((p) => updatedChapterIds.includes(p.id)),
    [posts, updatedChapterIds]
  );

  const handleSendChatInternal = async (
    text: string,
    targetRoleOverride?: EditorialDivisionId
  ) => {
    const trimmed = text.trim();
    if (trimmed.length < 2) return;
    setRunError(null);
    setCommandInput('');
    try {
      await onSendChat(trimmed, targetRoleOverride || selectedTargetRole);
    } catch (err: unknown) {
      setRunError(err instanceof Error ? err.message : 'Gagal menghubungi Ruang Redaksi AI CMS.');
    }
  };

  const handleFocusDivisionChat = (roleId: EditorialDivisionId) => {
    setSelectedTargetRole(roleId === 'orchestrator' ? 'all_redaksi' : roleId);
    const inputEl = document.getElementById('orchestrator-command');
    inputEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    inputEl?.focus();
  };

  const handleDiagnoseHandoff = async (handoff: EditorialHandoffReport) => {
    const prompt = `Diagnosa kenapa "${handoff.chapterTitle}" mengalami status "${handoff.status}" pada estafet ${handoff.fromRole} -> ${handoff.toRole}${handoff.errorReason ? ` (${handoff.errorReason})` : ''}, dan berikan saran tindak lanjut terbaik.`;
    setSelectedTargetRole('all_redaksi');
    await handleSendChatInternal(prompt, 'all_redaksi');
    const inputEl = document.getElementById('orchestrator-command');
    inputEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDirectExecuteInternal = async (
    command: string,
    options?: {
      autoPilot?: boolean;
      includeLegacyBatch?: boolean;
      legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
      targetChapterIds?: string[];
      scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
    }
  ) => {
    const trimmed = command.trim();
    if (trimmed.length < 4 || isRunning) return;
    setRunError(null);
    try {
      await onRunCommand(trimmed, options);
    } catch (err: unknown) {
      setRunError(err instanceof Error ? err.message : 'Gagal menjalankan Kepala Agen AI CMS.');
    }
  };

  const handleRetryQueueRun = async () => {
    if (retryQueue.length === 0 || isRunning) return;
    const targets = retryQueue
      .map((item) =>
        item.bookNumber
          ? `Bab ${item.nomorBab.replace(/\D+/g, '')} Buku ${item.bookNumber}`
          : item.title
      )
      .join(', ');
    const retryPrompt = `Coba ulang khusus antrean gagal berikut dan simpan ke Firebase Firestore: ${targets}`;
    setCommandInput(retryPrompt);
    await handleDirectExecuteInternal(retryPrompt);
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
      {/* Header & Workforce Attendance Board */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400 shrink-0" />
              <span>Kepala Agen AI CMS (Asisten &amp; Master Orchestrator)</span>
            </h2>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Smart Key Pool:{' '}
                <strong className="text-cyan-300 tabular-nums">
                  {keySummary.usableCount}/{keySummary.totalConfigured} kunci siap ({keySummary.enginesText})
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Auto-Retry 4x Lintas Provider + Smart Skip</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  firebaseStatus.activeSource === 'firestore'
                    ? 'text-emerald-400 font-semibold'
                    : 'text-amber-400 font-semibold'
                }
              >
                {firebaseStatus.activeSource === 'firestore'
                  ? 'Sinkron Real-Time Firebase Firestore'
                  : 'Cache Lokal'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenKeySettings}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0"
          >
            Kelola Pool 28 API Key
          </button>
        </div>

        {/* Live Workforce Attendance Board + 4 Divisions */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-bold text-slate-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                Absensi Worker API Key:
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded border border-slate-800 bg-slate-900 hover:bg-slate-800 text-[11px] font-medium text-slate-300 whitespace-nowrap shrink-0"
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
                  subtitle: '1.500–2.500 kata (3–5 sub-bab) & CLI',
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

        {/* Katalog Kurikulum 7-Book · 66-Chapter Direct Visibility Strip (incl. Buku 6 KKA & Buku 7 Dasar TJKT Fase E) */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Status Katalog Buku Kurikulum ({TJKT_FASE_F_BOOKS.length} Buku ·{' '}
              {TJKT_FASE_F_CATALOG.length} Bab):{' '}
              <span className="text-cyan-300 tabular-nums">
                {faseFProgress.totalReady}/{faseFProgress.totalCatalog} siap
              </span>
            </span>
            <span className="text-[11px] text-slate-400">
              Ketuk buku untuk menyiapkan perintah penyusunan bab
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2 text-xs">
            {faseFProgress.books.map((b) => (
              <button
                key={b.bookNumber}
                type="button"
                disabled={isRunning}
                onClick={() =>
                  setCommandInput(
                    b.bookNumber === 8
                      ? 'Kerjakan seluruh 6 bab yang belum dibuat di Buku 8 (Buku KKA Fase F - Versi Umum SMA/MA/SMK/MAK) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok kode Python/SQL/IoT/AI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.'
                      : b.bookNumber === 7
                      ? 'Kerjakan seluruh 7 bab yang belum dibuat di Buku 7 (Buku Dasar-Dasar TJKT Fase E - Kelas X Kurikulum Merdeka) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok CLI/SOP <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.'
                      : b.bookNumber === 6
                      ? 'Kerjakan seluruh 14 bab yang belum dibuat di Buku 6 (Buku KKA Fase F - TKJ: Koding dan Kecerdasan Artifisial) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, blok kode Python/SQL/CLI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.'
                      : `Buatkan semua bab yang belum dibuat di Buku ${b.bookNumber} Fase F melewati QC 5 Gerbang (wajib skor >= 95/100, SVG & 15 soal HOTS), lalu simpan ke Firebase Firestore.`
                  )
                }
                className={`rounded-lg border px-3 py-2 min-h-[48px] text-left transition-colors disabled:opacity-50 ${
                  b.bookNumber === 8
                    ? 'border-violet-700/60 bg-violet-950/20 hover:border-violet-500 hover:bg-violet-950/35'
                    : b.bookNumber === 7
                    ? 'border-emerald-700/60 bg-emerald-950/20 hover:border-emerald-500 hover:bg-emerald-950/35'
                    : b.bookNumber === 6
                    ? 'border-amber-700/60 bg-amber-950/20 hover:border-amber-500 hover:bg-amber-950/35'
                    : 'border-slate-800 bg-slate-900/80 hover:border-cyan-700 hover:bg-slate-900'
                }`}
              >
                <div className="font-bold text-slate-200 truncate">
                  {b.bookNumber === 8
                    ? 'Buku 8 · KKA Umum'
                    : b.bookNumber === 7
                    ? 'Buku 7 · Dasar X'
                    : b.bookNumber === 6
                    ? 'Buku 6 · KKA TKJ'
                    : `Buku ${b.bookNumber}`}
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {b.ready}/{b.total} bab {b.missing > 0 ? `(sisa ${b.missing})` : '✓'}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 0. Live 5-Division Task Progress Panel */}
      <DivisionProgressPanel
        divisions={divisionProgress}
        isRunning={isRunning || isProcessingBatch}
        onSelectDivisionChat={handleFocusDivisionChat}
      />

      {/* 1 & 2. Ruang Redaksi Multi-Agen + Diagnosa Masalah Terukur */}
      <AgentConversationPanel
        activePost={activePost}
        settings={settings}
        messages={conversationMessages}
        selectedTargetRole={selectedTargetRole}
        onSelectTargetRole={setSelectedTargetRole}
        inputValue={commandInput}
        onInputChange={setCommandInput}
        presets={PRESET_OPTIONS}
        isChatting={isChatting}
        isRunning={isRunning}
        isProcessingBatch={isProcessingBatch}
        autoPilot={autoPilot}
        scannedLegacyCount={scannedLegacyCount}
        totalConfiguredKeys={keySummary.totalConfigured}
        runError={runError}
        runSummary={runSummary}
        retryQueue={retryQueue}
        onSendChat={handleSendChatInternal}
        onExecuteDirectCommand={handleDirectExecuteInternal}
        onQuickAction={onQuickAction}
        onClearConversation={onClearConversation}
        onStopCommand={onStopCommand}
        onToggleCrossProviderFailover={onToggleCrossProviderFailover}
        onToggleAutoPilot={onToggleAutoPilot}
        onRetryQueueRun={handleRetryQueueRun}
      />

      {/* 2B. Inter-Division Handoff Feed (Structured Hand-Off Reports & Bounded Revision Cap) */}
      <EditorialHandoffFeedPanel
        handoffs={editorialHandoffs}
        isBusy={isChatting || isRunning || isProcessingBatch}
        onDiagnoseHandoff={handleDiagnoseHandoff}
        onClearHandoffs={onClearHandoffs}
      />

      {/* 3 & 4. Persistent Background Queue (Firestore + Server Heartbeat + Stale Recovery + Cron Guide) */}
      <AgentBackgroundQueuePanel
        jobs={queueJobs}
        control={queueControl}
        below100Count={liveBelow100Scan.below100Count}
        cronSecretConfigured={cronSecretConfigured}
        isProcessingBatch={isProcessingBatch}
        isSyncingQueue={isSyncingQueue}
        onPauseQueue={onPauseQueue}
        onResumeQueue={onResumeQueue}
        onProcessOneBatch={onProcessOneBatch}
        onEnqueueBelow100={onEnqueueBelow100}
        onEnqueueKkaFaseF={onEnqueueKkaFaseF}
        onEnqueueDasarTjktFaseE={onEnqueueDasarTjktFaseE}
        onEnqueueKkaUmumFaseF={onEnqueueKkaUmumFaseF}
        onRefreshAndRecover={onRefreshAndRecoverQueue}
        onRemoveJob={onRemoveQueueJob}
        onClearDoneJobs={onClearDoneQueueJobs}
      />

      {/* Kartu Saran Pekerjaan Prioritas (Skor < 100/100) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Kartu Saran Pekerjaan Prioritas (Skor &lt; 100/100)
            </h3>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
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
                Sudah Diaudit/Diproses (&lt; 100):{' '}
                <strong className="text-cyan-300">{liveBelow100Scan.auditedBelow100Count}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Belum Diaudit:{' '}
                <strong className={liveBelow100Scan.unauditedCount > 0 ? 'text-amber-300' : 'text-slate-200'}>
                  {liveBelow100Scan.unauditedCount}
                </strong>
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
                void handleDirectExecuteInternal(AUDIT_BELOW_100_PROMPT, {
                  scanMode: 'audit_below_100',
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors"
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
                  void handleDirectExecuteInternal(AUTO_LOOP_100_PROMPT, {
                    scanMode: 'auto_loop_100',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {below100Scan || sessionRepairedIds.length > 0 || updatedChapterIds.length > 0
                  ? 'Lanjutkan Putaran Berikutnya'
                  : 'Terapkan Semua Saran & Tuntaskan (< 100)'}
              </button>
            )}
          </div>
        </div>

        {liveBelow100Scan.below100Count > 0 && (
          <div
            role="group"
            aria-label="Filter status item skor di bawah 100"
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            {(
              [
                { id: 'all', label: 'Semua (< 100)', count: liveBelow100Scan.below100Count },
                {
                  id: 'audited_or_repaired',
                  label: 'Sudah Diaudit/Diperbaiki',
                  count: liveBelow100Scan.auditedBelow100Count,
                },
                { id: 'unaudited', label: 'Belum Diaudit', count: liveBelow100Scan.unauditedCount },
                { id: 'ready_95', label: 'Siap Tuntas ≥ 95', count: liveBelow100Scan.readyToFinishCount },
              ] as const
            ).map((filterOption) => {
              const active = below100Filter === filterOption.id;
              return (
                <button
                  key={filterOption.id}
                  type="button"
                  onClick={() => setBelow100Filter(filterOption.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                    active
                      ? 'border-cyan-500/80 bg-cyan-950/60 text-cyan-200'
                      : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span>{filterOption.label}</span>
                  <span className={active ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
                    ({filterOption.count})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {liveBelow100Scan.below100Count === 0 ? (
          <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Seluruh {liveBelow100Scan.totalChapters} bab tersimpan sudah mencapai skor sempurna 100/100 pada Audit Pro Blogger &amp; 5 Gerbang Erlangga.
            </span>
          </div>
        ) : filteredBelow100Suggestions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/75 px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <span>
              Tidak ada bab yang cocok dengan filter aktif saat ini ({liveBelow100Scan.below100Count} bab tersedia di daftar keseluruhan).
            </span>
            <button
              type="button"
              onClick={() => setBelow100Filter('all')}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0"
            >
              Tampilkan Semua (&lt; 100)
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/75 max-h-[380px] overflow-y-auto">
            {filteredBelow100Suggestions.map((s) => {
              const statusTextClass =
                s.processStatus === 'repaired_session_below_100'
                  ? 'text-emerald-300'
                  : s.processStatus === 'audited_below_100'
                  ? 'text-cyan-300'
                  : 'text-amber-300';

              return (
                <div
                  key={s.chapterId}
                  className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
                        #{s.priorityRank}
                      </span>
                      {s.bookOrClassLabel && (
                        <>
                          <span className="font-semibold text-[11px] text-slate-300 whitespace-nowrap">
                            {s.bookOrClassLabel}
                          </span>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                        </>
                      )}
                      <span className="font-bold text-white truncate">
                        {s.nomorBab} · {s.judulBab}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className={`text-[11px] font-semibold whitespace-nowrap ${statusTextClass}`}>
                        {s.statusLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                      <span className={s.currentScore < 80 ? 'font-bold text-rose-400' : 'font-bold text-amber-300'}>
                        Skor {s.currentScore}/100 → Target 100/100
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-slate-300">
                        Pro {s.proScore} · 5-Gate {s.fiveGateScore}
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

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isRunning || keySummary.totalConfigured === 0}
                      onClick={() => {
                        setCommandInput(s.suggestedInstruction);
                        void handleDirectExecuteInternal(s.suggestedInstruction, {
                          targetChapterIds: [s.chapterId],
                          scanMode: 'apply_suggestion',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/60 disabled:opacity-50 text-[11px] font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      Kerjakan Sekarang
                    </button>
                    <button
                      type="button"
                      disabled={isSyncingQueue || isProcessingBatch}
                      onClick={() => void onEnqueueChapter(s.chapterId, s.suggestedInstruction)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3 text-cyan-400" />
                      Antrekan
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChapterQa(s.chapterId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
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

      {/* Live Delegation Activity Log + Updated Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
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
              Belum ada log aktivitas delegasi. Kirim perintah melalui dialog di atas atau proses 1 batch antrean untuk melihat Kepala Agen bekerja secara langsung.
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

        <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">Bab Diperbarui pada Sesi Ini</h3>
            <p className="text-[11px] text-slate-400">
              Setiap bab yang diperbarui sub-agen atau batch latar belakang otomatis disimpan ke Firestore dan cache lokal.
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
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200"
                      >
                        Editor
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenChapterQa(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded border border-cyan-800 bg-cyan-950/40 hover:bg-cyan-900/50 text-[11px] font-semibold text-cyan-200"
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
