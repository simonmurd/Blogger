import type {
  AgentChatIntent,
  AgentChatQuickAction,
  AgentConversationMessage,
  AgentQueueControlState,
  AgentQueueJob,
  Below100ScanSummary,
  ErlanggaCmsPost,
  WorkforceRosterSnapshot,
} from '../src/types/erlanggaCms.ts';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  matchCatalogItemToPost,
} from '../src/data/tjktFaseFCatalog.ts';
import {
  countPostWords,
  evaluateFiveGateQc,
  scanChaptersBelow100,
} from '../src/utils/cmsQaAudit.ts';
import { parseStructuredJsonObject } from '../src/utils/targetedEditMerge.ts';
import { sharedAiKeyPool } from './aiKeyPool.ts';

export interface WorkspaceLiveDigest {
  totalChapters: number;
  faseFReadyCount: number;
  faseFTotalCount: number;
  faseFMissingByBook: Array<{ bookNumber: number; ready: number; total: number; missing: number }>;
  below100Scan: Below100ScanSummary;
  missingSvgChapters: Array<{ id: string; title: string; score: number }>;
  shortWordChapters: Array<{ id: string; title: string; words: number; score: number }>;
  lowMcChapters: Array<{ id: string; title: string; mcCount: number; score: number }>;
  workforce: {
    hadirCount: number;
    cooldownCount: number;
    offlineCount: number;
    totalConfigured: number;
    activeEngines: string[];
  };
  queue: {
    isPaused: boolean;
    queuedCount: number;
    runningCount: number;
    completedCount: number;
    failedCount: number;
    lastBatchAt?: string;
    lastBatchSummary?: string;
  };
  summaryLine: string;
}

export interface AgentChatExecutionPlan {
  kind: 'run_orchestrator' | 'queue_directive';
  command: string;
  scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
  targetChapterIds?: string[];
  autoPilot?: boolean;
  includeLegacyBatch?: boolean;
  queueDirective?: 'pause' | 'resume' | 'process_batch' | 'enqueue_below_100' | 'enqueue_chapters';
}

export interface AgentChatResponsePayload {
  intent: AgentChatIntent;
  reply: string;
  quickActions: AgentChatQuickAction[];
  executionPlan?: AgentChatExecutionPlan;
  contextSummary: string;
  providerUsed: string;
}

export function buildLiveWorkspaceContextDigest(params: {
  posts: ErlanggaCmsPost[];
  workforce: WorkforceRosterSnapshot;
  queueJobs: AgentQueueJob[];
  queueControl: AgentQueueControlState;
  sessionRepairedIds?: string[];
  sessionAuditedIds?: string[];
}): WorkspaceLiveDigest {
  const {
    posts,
    workforce,
    queueJobs,
    queueControl,
    sessionRepairedIds = [],
    sessionAuditedIds = [],
  } = params;

  const below100Scan = scanChaptersBelow100(posts, 1, {
    repairedInSessionIds: sessionRepairedIds,
    auditedInSessionIds: sessionAuditedIds,
  });

  const matchedFaseF = new Set<string>();
  for (const item of TJKT_FASE_F_CATALOG) {
    if (matchCatalogItemToPost(item, posts)) {
      matchedFaseF.add(item.id);
    }
  }

  const faseFMissingByBook = TJKT_FASE_F_BOOKS.map((b) => {
    const items = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === b.bookNumber);
    const ready = items.filter((c) => matchedFaseF.has(c.id)).length;
    return {
      bookNumber: b.bookNumber,
      ready,
      total: items.length,
      missing: items.length - ready,
    };
  });

  const missingSvgChapters: Array<{ id: string; title: string; score: number }> = [];
  const shortWordChapters: Array<{ id: string; title: string; words: number; score: number }> = [];
  const lowMcChapters: Array<{ id: string; title: string; mcCount: number; score: number }> = [];

  for (const post of posts) {
    const qc = evaluateFiveGateQc(post);
    const label = `${post.meta.nomor_bab} · ${post.meta.judul_bab}`;
    if (!qc.hasValidSvg || qc.breakdown.validitasSvg < 20) {
      missingSvgChapters.push({ id: post.id, title: label, score: qc.totalScore });
    }
    const words = countPostWords(post);
    if (words < 1450) {
      shortWordChapters.push({ id: post.id, title: label, words, score: qc.totalScore });
    }
    if (qc.mcCount < 15) {
      lowMcChapters.push({ id: post.id, title: label, mcCount: qc.mcCount, score: qc.totalScore });
    }
  }

  const activeEngines = Array.from(
    new Set(
      workforce.workers
        .filter((w) => w.attendance === 'hadir')
        .map((w) => String(w.engine || w.provider).toUpperCase())
    )
  );

  const queuedCount = queueJobs.filter((j) => j.status === 'queued').length;
  const runningCount = queueJobs.filter((j) => j.status === 'running').length;
  const completedCount = queueJobs.filter((j) => j.status === 'completed').length;
  const failedCount = queueJobs.filter((j) => j.status === 'failed').length;

  const summaryLine =
    `Database: ${posts.length} bab (${below100Scan.perfectCount} tuntas 100/100, ${below100Scan.below100Count} skor < 100, ${below100Scan.unauditedCount} belum diaudit) · ` +
    `Fase F: ${matchedFaseF.size}/${TJKT_FASE_F_CATALOG.length} · ` +
    `API Key Hadir: ${workforce.hadirCount}/${workforce.totalConfigured} (${activeEngines.join(', ') || 'belum aktif'}) · ` +
    `Antrean Latar Belakang: ${queueControl.isPaused ? 'DIJEDA' : 'AKTIF'} (${queuedCount} antre, ${runningCount} berjalan, ${completedCount} selesai)`;

  return {
    totalChapters: posts.length,
    faseFReadyCount: matchedFaseF.size,
    faseFTotalCount: TJKT_FASE_F_CATALOG.length,
    faseFMissingByBook,
    below100Scan,
    missingSvgChapters: missingSvgChapters.slice(0, 12),
    shortWordChapters: shortWordChapters.slice(0, 12),
    lowMcChapters: lowMcChapters.slice(0, 12),
    workforce: {
      hadirCount: workforce.hadirCount,
      cooldownCount: workforce.cooldownCount,
      offlineCount: workforce.offlineCount,
      totalConfigured: workforce.totalConfigured,
      activeEngines,
    },
    queue: {
      isPaused: queueControl.isPaused,
      queuedCount,
      runningCount,
      completedCount,
      failedCount,
      lastBatchAt: queueControl.lastBatchAt,
      lastBatchSummary: queueControl.lastBatchSummary,
    },
    summaryLine,
  };
}

export function classifyDeterministicChatIntent(message: string): {
  intent: AgentChatIntent;
  queueDirective?: AgentChatExecutionPlan['queueDirective'];
  scanMode?: AgentChatExecutionPlan['scanMode'];
} {
  const lower = message.trim().toLowerCase();

  // Explicit queue control directives
  if (/\b(jeda|pause|hentikan sementara)\s+(?:semua\s+)?antrean\b/i.test(lower)) {
    return { intent: 'queue_action', queueDirective: 'pause' };
  }
  if (/\b(lanjutkan|resume|aktifkan lagi|jalankan lagi)\s+(?:semua\s+)?antrean\b/i.test(lower)) {
    return { intent: 'queue_action', queueDirective: 'resume' };
  }
  if (/\b(proses|jalankan|eksekusi)\s*(?:1|satu)?\s*batch(?:\s+sekarang)?\b/i.test(lower)) {
    return { intent: 'queue_action', queueDirective: 'process_batch' };
  }
  if (/\b(antrekan|masukkan\s+(?:ke\s+)?antrean|enqueue)\b/i.test(lower)) {
    return { intent: 'queue_action', queueDirective: 'enqueue_below_100' };
  }

  // Clear question / analytical inquiry patterns
  const looksLikeQuestion =
    /\?$/.test(lower) ||
    /^(apa|apakah|bagaimana|gimana|kenapa|mengapa|berapa|mana\s+saja|bab\s+mana|siapa|kapan|jelaskan|analisis|analisa|bandingkan|sarankan|rekomendasikan|rangkum|cek\s+kondisi|status\s+saat\s+ini|laporan|lihat\s+status)\b/i.test(
      lower
    );

  // Explicit action / imperative execution verbs
  const hasActionVerb =
    /\b(perbaiki|tuntaskan|auto[-\s]*tuntaskan|kerjakan|buatkan|susun|generate|lengkapi|modernisasi|optimalkan|audit\s+semua|jalankan\s+loop|prioritaskan\s+dan\s+kerjakan|eksekusi|upgrade|revisi|benahi|tambah(?:kan)?\s+(?:svg|soal|diagram))\b/i.test(
      lower
    );

  if (hasActionVerb && !/^(apakah|bagaimana\s+cara|kenapa|mengapa|sarankan|rekomendasikan)\b/i.test(lower)) {
    const mentionsBelow100 =
      /(?:skor\s*(?:<|di\s*bawah|kurang\s*dari)\s*100|belum\s*100|tuntaskan.*100|<\s*100|skor\s+terendah)/i.test(
        lower
      );
    const auditOnly =
      /\b(audit\s*(?:&|dan)\s*saran|pindai\s+saja)\b/i.test(lower) &&
      !/\b(tuntaskan|perbaiki|kerjakan|benahi)\b/i.test(lower);
    return {
      intent: 'execute_command',
      scanMode: mentionsBelow100 ? (auditOnly ? 'audit_below_100' : 'auto_loop_100') : undefined,
    };
  }

  if (looksLikeQuestion || !hasActionVerb) {
    return { intent: 'chat_analysis' };
  }

  return { intent: 'execute_command' };
}

function matchMentionedChapters(message: string, posts: ErlanggaCmsPost[]): ErlanggaCmsPost[] {
  const lower = message.toLowerCase();
  const matched: ErlanggaCmsPost[] = [];

  // Match "Bab X Buku Y" or "Bab X"
  const babBookMatch = lower.match(/\bbab\s*(\d{1,2})\s*(?:buku\s*(\d))?/i);
  if (babBookMatch) {
    const babNum = Number(babBookMatch[1]);
    const bookNum = babBookMatch[2] ? Number(babBookMatch[2]) : null;
    for (const p of posts) {
      const nomorDigits = Number(String(p.meta.nomor_bab || '').replace(/\D+/g, ''));
      const metaBlob = `${p.id} ${p.meta.mapel} ${p.meta.judul_bab} ${p.meta.labels.join(' ')}`.toLowerCase();
      const matchesBook =
        !bookNum ||
        metaBlob.includes(`buku ${bookNum}`) ||
        metaBlob.includes(`buku-${bookNum}`) ||
        metaBlob.includes(`b${bookNum}-`);
      if (nomorDigits === babNum && matchesBook) {
        matched.push(p);
      }
    }
  }

  // Also check explicit "N bab skor terendah"
  const lowestCountMatch = lower.match(/\b(\d{1,2})\s*bab\s+(?:dengan\s+)?skor\s+terendah\b/i);
  if (lowestCountMatch && matched.length === 0) {
    const count = Math.max(1, Math.min(10, Number(lowestCountMatch[1])));
    const scan = scanChaptersBelow100(posts, 1);
    const lowestIds = new Set(scan.suggestions.slice(0, count).map((s) => s.chapterId));
    return posts.filter((p) => lowestIds.has(p.id));
  }

  return matched.slice(0, 6);
}

function buildContextualQuickActions(digest: WorkspaceLiveDigest): AgentChatQuickAction[] {
  const actions: AgentChatQuickAction[] = [];
  const topSuggestion = digest.below100Scan.suggestions[0];

  if (topSuggestion) {
    actions.push({
      id: `qa-fix-top-${topSuggestion.chapterId}`,
      label: `Perbaiki Prioritas #1 (${topSuggestion.nomorBab}, Skor ${topSuggestion.currentScore})`,
      actionType: 'run_orchestrator',
      command: topSuggestion.suggestedInstruction,
      scanMode: 'apply_suggestion',
      targetChapterIds: [topSuggestion.chapterId],
    });
  }

  if (digest.below100Scan.below100Count > 0) {
    actions.push({
      id: 'qa-enqueue-below100',
      label: `Antrekan ${digest.below100Scan.below100Count} Bab (< 100) di Latar Belakang`,
      actionType: 'enqueue_below_100',
    });
    actions.push({
      id: 'qa-autoloop-100',
      label: 'Jalankan Auto-Tuntaskan Skor < 100',
      actionType: 'run_orchestrator',
      command:
        'Jalankan loop pemindaian dan perbaikan berkelanjutan untuk seluruh bab berskor di bawah 100/100 hingga mencapai 100/100 dan simpan ke Firebase Firestore.',
      scanMode: 'auto_loop_100',
    });
  }

  if (digest.queue.queuedCount > 0) {
    actions.push({
      id: 'qa-process-batch',
      label: `Proses 1 Batch Sekarang (${digest.queue.queuedCount} antre)`,
      actionType: 'process_batch',
    });
  }

  return actions.slice(0, 4);
}

function buildDeterministicFallbackReply(params: {
  message: string;
  digest: WorkspaceLiveDigest;
  baseIntent: ReturnType<typeof classifyDeterministicChatIntent>;
  mentionedChapters: ErlanggaCmsPost[];
}): AgentChatResponsePayload {
  const { message, digest, baseIntent, mentionedChapters } = params;
  const quickActions = buildContextualQuickActions(digest);

  if (baseIntent.intent === 'queue_action' && baseIntent.queueDirective) {
    const labelMap: Record<NonNullable<AgentChatExecutionPlan['queueDirective']>, string> = {
      pause: 'Menjeda seluruh antrean latar belakang di Firebase Firestore dan server.',
      resume: 'Melanjutkan antrean latar belakang agar batch otomatis kembali aktif.',
      process_batch: 'Menjalankan 1 batch antrean latar belakang sekarang dan memperbarui heartbeat.',
      enqueue_below_100: `Memasukkan ${digest.below100Scan.below100Count} bab berskor < 100 ke antrean persisten berdasarkan prioritas skor terendah.`,
      enqueue_chapters: 'Memasukkan bab pilihan ke antrean latar belakang Firestore.',
    };
    return {
      intent: 'queue_action',
      reply: `Siap, perintah antrean diterima.\n\n**Rencana Aksi:**\n- ${labelMap[baseIntent.queueDirective]}\n- Status antrean saat ini: ${digest.queue.queuedCount} antre, ${digest.queue.runningCount} berjalan, ${digest.queue.completedCount} selesai.`,
      quickActions,
      executionPlan: {
        kind: 'queue_directive',
        command: message,
        queueDirective: baseIntent.queueDirective,
        targetChapterIds: mentionedChapters.map((c) => c.id),
      },
      contextSummary: digest.summaryLine,
      providerUsed: 'deterministic-router',
    };
  }

  if (baseIntent.intent === 'execute_command') {
    const targetIds = mentionedChapters.map((c) => c.id);
    const targetNames = mentionedChapters
      .map((c) => `${c.meta.nomor_bab} (${c.meta.judul_bab})`)
      .join(', ');
    return {
      intent: 'execute_command',
      reply:
        `Perintah kerja terdeteksi dan langsung saya delegasikan ke tim divisi spesialis.\n\n` +
        `**Rencana Eksekusi:**\n` +
        `- Target: ${targetNames || (baseIntent.scanMode ? `${digest.below100Scan.below100Count} bab berskor < 100/100` : 'Sesuai cakupan perintah')}\n` +
        `- Worker siap: ${digest.workforce.hadirCount} kunci Hadir (${digest.workforce.activeEngines.join(', ') || 'Auto Pool'}) dengan Smart Skip + Auto-Retry 4x.\n` +
        `- Hasil akhir otomatis diaudit ulang dan disimpan ke Firebase Firestore.`,
      quickActions,
      executionPlan: {
        kind: 'run_orchestrator',
        command: message,
        scanMode:
          targetIds.length > 0 && baseIntent.scanMode === 'auto_loop_100'
            ? 'apply_suggestion'
            : baseIntent.scanMode,
        targetChapterIds: targetIds.length > 0 ? targetIds : undefined,
        autoPilot: /auto[-\s]*pilot|pabrik\s*konten/i.test(message),
        includeLegacyBatch: /postingan\s+lama|legacy|modernisasi/i.test(message),
      },
      contextSummary: digest.summaryLine,
      providerUsed: 'deterministic-router',
    };
  }

  const topList = digest.below100Scan.suggestions
    .slice(0, 5)
    .map(
      (s, i) =>
        `${i + 1}. **${s.nomorBab} · ${s.judulBab}** — Skor **${s.currentScore}/100** (${s.statusLabel}) · Saran: *${s.recommendedDivisionLabel}* (${s.primaryIssue})`
    )
    .join('\n');

  const reply =
    `Berikut analisis langsung berdasarkan kondisi nyata database **Simonmurd AI CMS** saat ini:\n\n` +
    `**Ringkasan Database & Kurikulum:**\n` +
    `- Total bab tersimpan: **${digest.totalChapters} bab** (**${digest.below100Scan.perfectCount}** sudah tuntas 100/100, **${digest.below100Scan.below100Count}** masih < 100/100, **${digest.below100Scan.unauditedCount}** belum diaudit).\n` +
    `- Kerangka Kurikulum Fase F: **${digest.faseFReadyCount}/${digest.faseFTotalCount} bab** tersedia.\n` +
    `- Visual & Kedalaman: **${digest.missingSvgChapters.length} bab** perlu perbaikan SVG, **${digest.shortWordChapters.length} bab** materinya < 1.450 kata, **${digest.lowMcChapters.length} bab** soal PG-nya < 15.\n\n` +
    `**Status Pool API Key & Antrean Latar Belakang:**\n` +
    `- API Key: **${digest.workforce.hadirCount} Hadir** (${digest.workforce.activeEngines.join(', ') || 'belum aktif'}), ${digest.workforce.cooldownCount} Cooldown, ${digest.workforce.offlineCount} Offline.\n` +
    `- Antrean Latar Belakang: **${digest.queue.isPaused ? 'Dijeda' : 'Aktif'}** (${digest.queue.queuedCount} antre, ${digest.queue.runningCount} berjalan, ${digest.queue.completedCount} selesai, ${digest.queue.failedCount} gagal).\n\n` +
    (topList
      ? `**Prioritas Perbaikan Teratas:**\n${topList}\n\nAnda dapat langsung menekan salah satu tombol aksi cepat di bawah atau memberi perintah lanjutan.`
      : `Seluruh bab tersimpan sudah mencapai skor **100/100**. Anda dapat melanjutkan penyusunan sisa bab Fase F atau modernisasi postingan lama Blogger.`);

  return {
    intent: 'chat_analysis',
    reply,
    quickActions,
    contextSummary: digest.summaryLine,
    providerUsed: 'live-context-analyzer',
  };
}

export async function runKepalaAgenConversation(params: {
  message: string;
  history: Array<Pick<AgentConversationMessage, 'role' | 'content' | 'intent'>>;
  posts: ErlanggaCmsPost[];
  workforce: WorkforceRosterSnapshot;
  queueJobs: AgentQueueJob[];
  queueControl: AgentQueueControlState;
  disabledSlots: Set<string>;
  allowCrossProviderFailover: boolean;
  sessionRepairedIds?: string[];
  sessionAuditedIds?: string[];
}): Promise<AgentChatResponsePayload> {
  const {
    message,
    history,
    posts,
    workforce,
    queueJobs,
    queueControl,
    disabledSlots,
    allowCrossProviderFailover,
    sessionRepairedIds,
    sessionAuditedIds,
  } = params;

  const digest = buildLiveWorkspaceContextDigest({
    posts,
    workforce,
    queueJobs,
    queueControl,
    sessionRepairedIds,
    sessionAuditedIds,
  });
  const baseIntent = classifyDeterministicChatIntent(message);
  const mentionedChapters = matchMentionedChapters(message, posts);
  const fallback = buildDeterministicFallbackReply({
    message,
    digest,
    baseIntent,
    mentionedChapters,
  });

  // For direct queue control commands (pause/resume/process 1 batch), respond immediately with zero latency
  if (baseIntent.intent === 'queue_action') {
    return fallback;
  }

  // If no keys are currently online, return rich deterministic live analysis immediately
  if (workforce.hadirCount === 0) {
    return fallback;
  }

  const compactContext = {
    database: {
      totalChapters: digest.totalChapters,
      perfect100: digest.below100Scan.perfectCount,
      below100: digest.below100Scan.below100Count,
      auditedBelow100: digest.below100Scan.auditedBelow100Count,
      unaudited: digest.below100Scan.unauditedCount,
      readyToFinish95Plus: digest.below100Scan.readyToFinishCount,
    },
    faseF: {
      ready: digest.faseFReadyCount,
      total: digest.faseFTotalCount,
      byBook: digest.faseFMissingByBook,
    },
    topPriorityBelow100: digest.below100Scan.suggestions.slice(0, 8).map((s) => ({
      id: s.chapterId,
      nomorBab: s.nomorBab,
      judulBab: s.judulBab,
      score: s.currentScore,
      status: s.statusLabel,
      division: s.recommendedDivisionLabel,
      issue: s.primaryIssue,
    })),
    missingSvgCount: digest.missingSvgChapters.length,
    shortWordCount: digest.shortWordChapters.length,
    lowMcCount: digest.lowMcChapters.length,
    workforce: digest.workforce,
    backgroundQueue: digest.queue,
    mentionedChapters: mentionedChapters.map((c) => ({
      id: c.id,
      nomorBab: c.meta.nomor_bab,
      judulBab: c.meta.judul_bab,
      score: c.last_audit_score ?? evaluateFiveGateQc(c).totalScore,
    })),
  };

  const recentTurns = history.slice(-8).map((m) => ({
    role: m.role,
    intent: m.intent,
    content: String(m.content || '').slice(0, 500),
  }));

  try {
    const aiRes = await sharedAiKeyPool.executeWithSmartRetry<{
      intent?: string;
      reply?: string;
      shouldExecute?: boolean;
      executionCommand?: string;
      scanMode?: string;
      targetChapterIds?: string[];
      queueDirective?: string;
      quickActions?: Array<{
        label?: string;
        actionType?: string;
        command?: string;
        scanMode?: string;
        targetChapterIds?: string[];
      }>;
    }>({
      preferredProvider: 'auto',
      allowCrossProviderFailover,
      disabledSlots,
      maxAttempts: 3,
      jsonMode: true,
      maxTokens: 2000,
      systemPrompt:
        'Anda adalah Kepala Agen AI CMS untuk Simonmurd AI CMS (penerbitan modul SMK TJKT berstandar Buku Teks Erlangga). ' +
        'Anda berdialog secara cerdas, ramah, ringkas, analitis, dan berbasis data nyata dari database Firestore, status 13+ API key, serta antrean latar belakang. ' +
        'Bedakan niat pengguna dengan tepat:\n' +
        '1. "chat_analysis": jika pengguna bertanya, berdiskusi, meminta laporan, menganalisis kekurangan bab, atau meminta saran prioritas (JANGAN jalankan eksekusi otomatis; berikan jawaban terstruktur dalam bahasa Indonesia + tombol quickActions).\n' +
        '2. "execute_command": jika pengguna memberi perintah kerja langsung (memperbaiki bab tertentu, memprioritaskan skor terendah, memproses buku tertentu, menjalankan Auto-Tuntaskan Skor < 100, membuat bab Fase F). Jelaskan singkat rencana aksinya di "reply", lalu set "shouldExecute": true.\n' +
        '3. "queue_action": jika pengguna meminta memasukkan bab ke antrean latar belakang, menjeda antrean, melanjutkan antrean, atau memproses 1 batch sekarang.\n\n' +
        'Kembalikan HANYA JSON valid dengan skema:\n' +
        '{\n' +
        '  "intent": "chat_analysis" | "execute_command" | "queue_action",\n' +
        '  "reply": "jawaban bahasa Indonesia yang jelas, analitis, menyebut angka & judul bab nyata dari konteks, pakai poin bullet bila membantu",\n' +
        '  "shouldExecute": boolean,\n' +
        '  "executionCommand": "string instruksi delegasi bila shouldExecute true",\n' +
        '  "scanMode": "auto_loop_100" | "audit_below_100" | "apply_suggestion" | null,\n' +
        '  "targetChapterIds": ["id bab valid dari konteks jika spesifik"],\n' +
        '  "queueDirective": "pause" | "resume" | "process_batch" | "enqueue_below_100" | "enqueue_chapters" | null,\n' +
        '  "quickActions": [{ "label": "teks tombol singkat <= 48 karakter", "actionType": "run_orchestrator" | "enqueue_below_100" | "process_batch" | "pause_queue" | "resume_queue", "command": "opsional", "scanMode": "opsional", "targetChapterIds": ["opsional"] }]\n' +
        '}',
      userPrompt:
        `KONTEKS NYATA APLIKASI SAAT INI:\n${JSON.stringify(compactContext)}\n\n` +
        `RIWAYAT PERCAKAPAN SEBELUMNYA:\n${JSON.stringify(recentTurns)}\n\n` +
        `PESAN PENGGUNA TERBARU:\n${message}`,
      parseAndValidate: (rawText) =>
        parseStructuredJsonObject<{
          intent?: string;
          reply?: string;
          shouldExecute?: boolean;
          executionCommand?: string;
          scanMode?: string;
          targetChapterIds?: string[];
          queueDirective?: string;
          quickActions?: Array<{
            label?: string;
            actionType?: string;
            command?: string;
            scanMode?: string;
            targetChapterIds?: string[];
          }>;
        }>(rawText, 'Respons JSON dialog Kepala Agen tidak valid.'),
    });

    const data = aiRes.data;
    const replyText = String(data.reply || '').trim();
    if (!replyText) return fallback;

    const validChapterIdSet = new Set(posts.map((p) => p.id));
    const parsedTargetIds = Array.isArray(data.targetChapterIds)
      ? data.targetChapterIds.map(String).filter((id) => validChapterIdSet.has(id)).slice(0, 12)
      : mentionedChapters.map((c) => c.id);

    const normalizedIntent: AgentChatIntent =
      data.intent === 'execute_command' || data.intent === 'queue_action' || data.intent === 'chat_analysis'
        ? data.intent
        : baseIntent.intent;

    const normalizedScanMode =
      data.scanMode === 'auto_loop_100' ||
      data.scanMode === 'audit_below_100' ||
      data.scanMode === 'apply_suggestion'
        ? data.scanMode
        : baseIntent.scanMode;

    const normalizedQueueDir =
      data.queueDirective === 'pause' ||
      data.queueDirective === 'resume' ||
      data.queueDirective === 'process_batch' ||
      data.queueDirective === 'enqueue_below_100' ||
      data.queueDirective === 'enqueue_chapters'
        ? data.queueDirective
        : baseIntent.queueDirective;

    let executionPlan: AgentChatExecutionPlan | undefined;
    if (normalizedIntent === 'queue_action' && normalizedQueueDir) {
      executionPlan = {
        kind: 'queue_directive',
        command: String(data.executionCommand || message).trim(),
        queueDirective: normalizedQueueDir,
        targetChapterIds: parsedTargetIds.length > 0 ? parsedTargetIds : undefined,
      };
    } else if (normalizedIntent === 'execute_command' && data.shouldExecute !== false) {
      executionPlan = {
        kind: 'run_orchestrator',
        command: String(data.executionCommand || message).trim(),
        scanMode:
          parsedTargetIds.length > 0 && normalizedScanMode === 'auto_loop_100'
            ? 'apply_suggestion'
            : normalizedScanMode,
        targetChapterIds: parsedTargetIds.length > 0 ? parsedTargetIds : undefined,
        autoPilot: /auto[-\s]*pilot|pabrik\s*konten/i.test(message),
        includeLegacyBatch: /postingan\s+lama|legacy|modernisasi/i.test(message),
      };
    }

    const allowedActionTypes = new Set<AgentChatQuickAction['actionType']>([
      'run_orchestrator',
      'enqueue_below_100',
      'enqueue_chapter',
      'process_batch',
      'pause_queue',
      'resume_queue',
      'open_qa',
    ]);

    const parsedQuickActions: AgentChatQuickAction[] = Array.isArray(data.quickActions)
      ? data.quickActions
          .filter(
            (qa) =>
              qa &&
              typeof qa.label === 'string' &&
              qa.label.trim().length >= 3 &&
              typeof qa.actionType === 'string' &&
              allowedActionTypes.has(qa.actionType as AgentChatQuickAction['actionType'])
          )
          .slice(0, 4)
          .map((qa, idx) => ({
            id: `ai-qa-${Date.now()}-${idx}`,
            label: String(qa.label).trim().slice(0, 64),
            actionType: qa.actionType as AgentChatQuickAction['actionType'],
            command: typeof qa.command === 'string' ? qa.command.slice(0, 1000) : undefined,
            scanMode:
              qa.scanMode === 'auto_loop_100' ||
              qa.scanMode === 'audit_below_100' ||
              qa.scanMode === 'apply_suggestion'
                ? qa.scanMode
                : undefined,
            targetChapterIds: Array.isArray(qa.targetChapterIds)
              ? qa.targetChapterIds.map(String).filter((id) => validChapterIdSet.has(id)).slice(0, 10)
              : undefined,
          }))
      : [];

    return {
      intent: normalizedIntent,
      reply: replyText.slice(0, 7500),
      quickActions: parsedQuickActions.length > 0 ? parsedQuickActions : fallback.quickActions,
      executionPlan,
      contextSummary: digest.summaryLine,
      providerUsed: `${aiRes.engine.toUpperCase()} (${aiRes.slotId})`,
    };
  } catch {
    return fallback;
  }
}
