import type {
  ActiveEditorialRoleId,
  AgentChatIntent,
  AgentChatQuickAction,
  AgentConversationMessage,
  AgentQueueControlState,
  AgentQueueJob,
  Below100ScanSummary,
  DivisionProgressState,
  EditorialDiagnosticBlock,
  EditorialDivisionId,
  EditorialHandoffReport,
  EditorialReplyBubble,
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
import {
  EDITORIAL_ROLE_LABELS,
  detectWeakestDivisionFromPost,
  extractPostEditorialMetrics,
} from './editorialHandoffTracker.ts';

export const EDITORIAL_TARGET_LABELS: Record<EditorialDivisionId, string> = {
  all_redaksi: 'Kepala Agen & Seluruh Redaksi',
  orchestrator: EDITORIAL_ROLE_LABELS.orchestrator,
  materi_seo: EDITORIAL_ROLE_LABELS.materi_seo,
  visual_svg: EDITORIAL_ROLE_LABELS.visual_svg,
  qa_bank_soal: EDITORIAL_ROLE_LABELS.qa_bank_soal,
  qa_auditor: EDITORIAL_ROLE_LABELS.qa_auditor,
};

const VALID_EDITORIAL_TARGETS = new Set<EditorialDivisionId>([
  'all_redaksi',
  'orchestrator',
  'materi_seo',
  'visual_svg',
  'qa_bank_soal',
  'qa_auditor',
]);

export function normalizeEditorialTargetRole(raw: unknown): EditorialDivisionId {
  if (typeof raw === 'string' && VALID_EDITORIAL_TARGETS.has(raw as EditorialDivisionId)) {
    return raw as EditorialDivisionId;
  }
  return 'all_redaksi';
}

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
    pacingMode?: string;
    recommendedBatchSize?: number;
    recommendedDelaySeconds?: number;
    nextAllowedRunAt?: string;
    pacingReason?: string;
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
  legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
  queueDirective?: 'pause' | 'resume' | 'process_batch' | 'enqueue_below_100' | 'enqueue_chapters';
  targetDivision?: EditorialDivisionId;
}

export interface AgentChatResponsePayload {
  intent: AgentChatIntent;
  speakerRole: EditorialDivisionId;
  reply: string;
  editorialReplies?: EditorialReplyBubble[];
  diagnostic?: EditorialDiagnosticBlock;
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

  const pacingTag = queueControl.pacingMode
    ? ` · Ritme Adaptif Gemini: ${queueControl.pacingMode.toUpperCase()} (batch ${queueControl.recommendedBatchSize ?? queueControl.batchSize}, jeda ${Math.round((queueControl.recommendedDelaySeconds ?? 300) / 60)} mnt)`
    : '';

  const summaryLine =
    `Database: ${posts.length} bab (${below100Scan.perfectCount} tuntas 100/100, ${below100Scan.below100Count} skor < 100, ${below100Scan.unauditedCount} belum diaudit) · ` +
    `Fase F: ${matchedFaseF.size}/${TJKT_FASE_F_CATALOG.length} · ` +
    `API Key Hadir: ${workforce.hadirCount}/${workforce.totalConfigured} (${activeEngines.join(', ') || 'belum aktif'}) · ` +
    `Antrean Latar Belakang: ${queueControl.isPaused ? 'DIJEDA' : 'AKTIF'} (${queuedCount} antre, ${runningCount} berjalan, ${completedCount} selesai)${pacingTag}`;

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
      pacingMode: queueControl.pacingMode,
      recommendedBatchSize: queueControl.recommendedBatchSize,
      recommendedDelaySeconds: queueControl.recommendedDelaySeconds,
      nextAllowedRunAt: queueControl.nextAllowedRunAt,
      pacingReason: queueControl.pacingReason,
    },
    summaryLine,
  };
}

export function isDiagnosticProblemQuery(message: string): boolean {
  const lower = message.trim().toLowerCase();
  return (
    /\b(diagnosa|diagnosis|kenapa|mengapa|penyebab|akar\s+masalah|masalah\s+apa|kendala|error|gagal|macet|stuck|mandek|tidak\s+naik|belum\s+100|kok\s+belum|perlu\s+tinjauan|fallback|rate\s*limit|429|revisi\s+terus|gagal\s+parsing)\b/i.test(
      lower
    ) && !/^(perbaiki|tuntaskan|jalankan|kerjakan|buatkan|antrekan|jeda|lanjutkan)\b/i.test(lower)
  );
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

  // Diagnostic queries always stay in analytical/diagnostic mode unless imperative first word
  if (isDiagnosticProblemQuery(lower)) {
    return { intent: 'chat_analysis' };
  }

  // Clear question / analytical inquiry patterns
  const looksLikeQuestion =
    /\?$/.test(lower) ||
    /^(apa|apakah|bagaimana|gimana|kenapa|mengapa|berapa|mana\s+saja|bab\s+mana|siapa|kapan|jelaskan|analisis|analisa|bandingkan|sarankan|rekomendasikan|rangkum|cek\s+kondisi|status\s+saat\s+ini|laporan|lihat\s+status|diagnosa|diagnosis)\b/i.test(
      lower
    );

  // Explicit action / imperative execution verbs
  const hasActionVerb =
    /\b(perbaiki|tuntaskan|auto[-\s]*tuntaskan|kerjakan|buatkan|susun|generate|generasi|lengkapi|modernisasi|optimalkan|audit\s+semua|jalankan\s+loop|prioritaskan\s+dan\s+kerjakan|eksekusi|upgrade|revisi|benahi|olah\s+arsip|tambah(?:kan)?\s+(?:svg|soal|diagram))\b/i.test(
      lower
    ) ||
    /\b(?:jadikan|produksi(?:kan)?|ubah|rombak)\b[\s\S]{0,70}\b(?:postingan\s+baru|edisi\s+baru|standar\s+(?:buku\s+pro|sekarang|erlangga)|buku\s+kka|kka\s+fase\s*f|buku\s*[1-6]|14\s*bab)\b/i.test(
      lower
    );

  if (hasActionVerb && !/^(apakah|bagaimana\s+cara|kenapa|mengapa|sarankan|rekomendasikan|diagnosa|diagnosis)\b/i.test(lower)) {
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
        metaBlob.includes(`b${bookNum}-`) ||
        (bookNum === 6 && /\bkka\b|koding\s+dan\s+kecerdasan\s+artifisial/i.test(metaBlob));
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

function scopeCommandToDivision(command: string, targetRole: EditorialDivisionId): string {
  if (targetRole === 'all_redaksi' || targetRole === 'orchestrator') {
    return command;
  }
  const rolePrefix: Record<Exclude<EditorialDivisionId, 'all_redaksi' | 'orchestrator'>, string> = {
    materi_seo: '[Fokus Divisi Editor Materi & SEO — Perdalam 3-5 sub-bab, CLI, dan SEO Blogger] ',
    visual_svg: '[Fokus Divisi Visual & SVG Lab — Perbaiki/lengkapi diagram teknis SVG valid] ',
    qa_bank_soal: '[Fokus Divisi Bank Soal — Lengkapi 15 PG HOTS, esai, dan praktik] ',
    qa_auditor: '[Fokus AI QA Auditor — Jalankan audit 5 Gerbang & verifikasi skor 100/100] ',
  };
  return `${rolePrefix[targetRole]}${command}`;
}

export function buildStructuredProblemDiagnosis(params: {
  message: string;
  targetRole: EditorialDivisionId;
  digest: WorkspaceLiveDigest;
  posts: ErlanggaCmsPost[];
  mentionedChapters: ErlanggaCmsPost[];
  recentHandoffs: EditorialHandoffReport[];
  queueJobs: AgentQueueJob[];
  divisionProgress: DivisionProgressState[];
}): {
  diagnostic: EditorialDiagnosticBlock;
  reply: string;
  quickActions: AgentChatQuickAction[];
} {
  const {
    targetRole,
    digest,
    posts,
    mentionedChapters,
    recentHandoffs,
    queueJobs,
    divisionProgress,
  } = params;

  const focusPost =
    mentionedChapters[0] ||
    (digest.below100Scan.suggestions[0]
      ? posts.find((p) => p.id === digest.below100Scan.suggestions[0].chapterId)
      : undefined);

  const issueHandoffs = recentHandoffs.filter(
    (h) =>
      h.status === 'kendala_fallback' ||
      h.status === 'perlu_tinjauan' ||
      h.status === 'revisi' ||
      Boolean(h.errorReason)
  );
  const focusHandoffs = focusPost
    ? recentHandoffs.filter((h) => h.chapterId === focusPost.id)
    : issueHandoffs;
  const latestErrorHandoff =
    focusHandoffs.find((h) => h.status === 'perlu_tinjauan' || h.status === 'kendala_fallback') ||
    issueHandoffs[0];

  const failedQueueJobs = queueJobs.filter((j) => j.status === 'failed' || Boolean(j.lastError));
  const focusQueueJob = focusPost
    ? queueJobs.find((j) => j.chapterId === focusPost.id)
    : failedQueueJobs[0];

  const facts: string[] = [];
  let relatedDivision = EDITORIAL_TARGET_LABELS[targetRole];
  let likelyCause = '';
  let nextStep = '';

  if (focusPost) {
    const qc = evaluateFiveGateQc(focusPost);
    const metrics = extractPostEditorialMetrics(focusPost);
    const weakest = detectWeakestDivisionFromPost(focusPost);
    const label = `${focusPost.meta.nomor_bab} · ${focusPost.meta.judul_bab}`;
    facts.push(
      `Bab fokus: ${label} — Skor QC ${qc.totalScore}/100 (${qc.passed ? 'Tuntas 100/100' : 'Belum 100/100'}).`
    );
    facts.push(
      `Metrik konten: ${metrics.wordCount ?? 0} kata, ${metrics.subBabCount ?? 0} sub-bab (target 3–5), SVG ${metrics.svgValid ? `valid (${metrics.svgCount ?? 1} diagram)` : 'belum valid / kurang'}, Bank Soal ${metrics.mcCount ?? 0}/15 PG HOTS.`
    );
    const failedGateNames = qc.gates
      .filter((g) => !g.passed)
      .map((g) => `${g.name} (${g.scoreLabel})`);
    if (failedGateNames.length > 0) {
      facts.push(`Gerbang QC yang belum penuh: ${failedGateNames.slice(0, 3).join(' | ')}.`);
    }

    relatedDivision = EDITORIAL_ROLE_LABELS[weakest.division];

    if (latestErrorHandoff?.status === 'perlu_tinjauan') {
      likelyCause = `Item ini sudah mencapai batas aman siklus revisi (${latestErrorHandoff.metrics.revisionCycle ?? 3}/${latestErrorHandoff.metrics.maxRevisionCycles ?? 3} putaran) namun skor masih tertahan di ${qc.totalScore}/100 karena ${weakest.reason}`;
      nextStep = `Lakukan perbaikan terfokus pada ${EDITORIAL_ROLE_LABELS[weakest.division]} atau buka tab AI QA Auditor untuk meninjau butir gagal secara spesifik tanpa mengulang loop tak terbatas.`;
    } else if (!metrics.svgValid) {
      likelyCause = `Visual & SVG Lab belum menghasilkan elemen <svg> teknis dengan viewBox yang valid atau masih terpotong saat generasi sebelumnya.`;
      nextStep = `Jalankan perbaikan khusus Divisi Visual & SVG Lab untuk ${focusPost.meta.nomor_bab} lalu verifikasi ulang di AI QA Auditor.`;
    } else if ((metrics.mcCount ?? 0) < 15) {
      likelyCause = `Jumlah soal Pilihan Ganda HOTS baru ${metrics.mcCount ?? 0} dari target 15 butir sehingga Gerbang Bank Soal belum mencapai bobot maksimal.`;
      nextStep = `Delegasikan ke Divisi Bank Soal untuk melengkapi 15 PG HOTS (A–E), esai, dan rubrik praktik pada ${focusPost.meta.nomor_bab}.`;
    } else if ((metrics.wordCount ?? 0) < 1450 || (metrics.subBabCount ?? 0) < 3) {
      likelyCause = `Kedalaman narasi teknis masih ${metrics.wordCount ?? 0} kata dengan ${metrics.subBabCount ?? 0} sub-bab (standar Erlangga mensyaratkan 3–5 sub-bab mendalam ±1.500–2.500 kata beserta contoh CLI/tabel).`;
      nextStep = `Delegasikan ke Divisi Editor Materi & SEO untuk memperdalam sub-bab, contoh konfigurasi CLI, dan narasi tanpa menghapus bagian yang sudah baik.`;
    } else {
      likelyCause = weakest.reason;
      nextStep = `Jalankan 1 putaran perbaikan terarah pada ${EDITORIAL_ROLE_LABELS[weakest.division]} dan verifikasi skor akhir di AI QA Auditor.`;
    }
  } else {
    facts.push(
      `Database saat ini memuat ${digest.totalChapters} bab: ${digest.below100Scan.perfectCount} tuntas 100/100, ${digest.below100Scan.below100Count} skor < 100, dan ${digest.below100Scan.unauditedCount} belum diaudit.`
    );
    facts.push(
      `Ringkasan temuan teknis: ${digest.missingSvgChapters.length} bab butuh perbaikan SVG, ${digest.shortWordChapters.length} bab < 1.450 kata, ${digest.lowMcChapters.length} bab PG < 15.`
    );
    relatedDivision =
      targetRole !== 'all_redaksi'
        ? EDITORIAL_TARGET_LABELS[targetRole]
        : 'Kepala Agen AI CMS & AI QA Auditor (Koordinasi Redaksi)';
    likelyCause =
      digest.below100Scan.below100Count === 0
        ? 'Tidak ditemukan bab bermasalah di bawah 100/100 pada database saat ini.'
        : 'Sebagian bab masih menunggu penyempurnaan lintas divisi atau belum selesai diproses seluruh gerbang QC.';
    nextStep =
      digest.below100Scan.below100Count === 0
        ? 'Lanjutkan penyusunan sisa bab Kerangka Kurikulum Fase F atau modernisasi postingan lama.'
        : 'Antrekan bab berskor < 100 ke antrean latar belakang atau jalankan Auto-Tuntaskan Skor < 100.';
  }

  if (latestErrorHandoff) {
    facts.push(
      `Catatan estafet terbaru: ${EDITORIAL_ROLE_LABELS[latestErrorHandoff.fromRole]} → ${EDITORIAL_ROLE_LABELS[latestErrorHandoff.toRole]} [${latestErrorHandoff.status}] — ${latestErrorHandoff.errorReason || latestErrorHandoff.summary}.`
    );
  }

  if (focusQueueJob && (focusQueueJob.status === 'failed' || focusQueueJob.lastError)) {
    facts.push(
      `Catatan antrean latar belakang: status ${focusQueueJob.status} (${focusQueueJob.attempts}/${focusQueueJob.maxAttempts} percobaan)${focusQueueJob.lastError ? ` · Error: ${focusQueueJob.lastError}` : ''}.`
    );
    if (/429|rate\s*limit|quota|cooldown/i.test(String(focusQueueJob.lastError || ''))) {
      likelyCause = `Terjadi pembatasan kuota/rate limit (HTTP 429) pada salah satu slot provider saat memproses batch latar belakang.`;
      nextStep = `Biarkan slot cooldown istirahat 60 detik atau aktifkan rotasi lintas provider agar batch berikutnya langsung memakai slot Hadir lain.`;
    }
  }

  facts.push(
    `Pool API Key & Antrean: ${digest.workforce.hadirCount} Hadir (${digest.workforce.activeEngines.join(', ') || 'belum aktif'}), ${digest.workforce.cooldownCount} Cooldown, ${digest.workforce.offlineCount} Offline · Antrean ${digest.queue.isPaused ? 'DIJEDA' : 'AKTIF'} (${digest.queue.queuedCount} antre, ${digest.queue.failedCount} gagal).`
  );

  const stalledDivisions = divisionProgress.filter((d) => d.status === 'kendala' || d.status === 'revisi');
  if (stalledDivisions.length > 0) {
    facts.push(
      `Status divisi aktif: ${stalledDivisions.map((d) => `${d.title} (${d.status}: ${d.lastSummary.slice(0, 80)})`).join(' ; ')}.`
    );
  }

  if (digest.workforce.hadirCount === 0) {
    likelyCause = `Seluruh slot API Key saat ini sedang tidak berstatus Hadir (${digest.workforce.cooldownCount} Cooldown, ${digest.workforce.offlineCount} Offline), sehingga proses otomatis tidak dapat mengeksekusi panggilan AI.`;
    nextStep = `Periksa tab Manajemen API Key, tunggu masa cooldown 60 detik selesai, atau aktifkan minimal 1 slot provider lintas mesin.`;
  }

  const diagnostic: EditorialDiagnosticBlock = {
    facts: facts.slice(0, 6),
    relatedDivision,
    likelyCause,
    nextStep,
  };

  const quickActions: AgentChatQuickAction[] = [];
  if (focusPost) {
    const focusSuggestion = digest.below100Scan.suggestions.find((s) => s.chapterId === focusPost.id);
    if (focusSuggestion) {
      quickActions.push({
        id: `diag-fix-${focusPost.id}`,
        label: `Perbaiki ${focusPost.meta.nomor_bab} (${focusSuggestion.recommendedDivisionLabel})`,
        actionType: 'run_orchestrator',
        command: focusSuggestion.suggestedInstruction,
        scanMode: 'apply_suggestion',
        targetChapterIds: [focusPost.id],
      });
    }
    quickActions.push({
      id: `diag-qa-${focusPost.id}`,
      label: `Buka AI QA Auditor (${focusPost.meta.nomor_bab})`,
      actionType: 'open_qa',
      chapterId: focusPost.id,
    });
  }
  if (digest.below100Scan.below100Count > 0) {
    quickActions.push({
      id: 'diag-enqueue-below100',
      label: `Antrekan ${digest.below100Scan.below100Count} Bab (< 100)`,
      actionType: 'enqueue_below_100',
    });
  }
  if (digest.queue.queuedCount > 0) {
    quickActions.push({
      id: 'diag-process-batch',
      label: `Proses 1 Batch Sekarang`,
      actionType: 'process_batch',
    });
  }

  const reply =
    `Berikut **Diagnosa Masalah Terukur** dari **${EDITORIAL_TARGET_LABELS[targetRole]}** berdasarkan data aktual database, log estafet antar-divisi, dan pool API Key:\n\n` +
    `**1. Fakta Tercatat**\n${diagnostic.facts.map((f) => `- ${f}`).join('\n')}\n\n` +
    `**2. Divisi & Tahap Terkait**\n- ${diagnostic.relatedDivision}\n\n` +
    `**3. Penyebab Paling Mungkin & Saran Tindak Lanjut**\n- **Penyebab:** ${diagnostic.likelyCause}\n- **Tindak Lanjut:** ${diagnostic.nextStep}`;

  return {
    diagnostic,
    reply,
    quickActions: quickActions.slice(0, 4),
  };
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

  const kkaUmumBook = digest.faseFMissingByBook.find((b) => b.bookNumber === 8);
  if (kkaUmumBook && kkaUmumBook.missing > 0 && actions.length < 4) {
    actions.push({
      id: 'qa-generate-kka-umum-fase-f',
      label: `Produksi Buku KKA Fase F Umum (Sisa ${kkaUmumBook.missing} Bab)`,
      actionType: 'run_orchestrator',
      command:
        'Kerjakan seluruh bab yang belum dibuat di Buku 8 (Buku KKA Fase F - Versi Umum SMA/MA/SMK/MAK, 6 Bab) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline, lalu simpan ke Firebase Firestore.',
    });
  }

  const dasarTjktBook = digest.faseFMissingByBook.find((b) => b.bookNumber === 7);
  if (dasarTjktBook && dasarTjktBook.missing > 0 && actions.length < 4) {
    actions.push({
      id: 'qa-generate-dasar-tjkt-fase-e',
      label: `Produksi Buku Dasar-Dasar TJKT Fase E (Sisa ${dasarTjktBook.missing} Bab)`,
      actionType: 'run_orchestrator',
      command:
        'Kerjakan seluruh bab yang belum dibuat di Buku 7 (Buku Dasar-Dasar TJKT Fase E - Kelas X Kurikulum Merdeka, 7 Bab) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline, lalu simpan ke Firebase Firestore.',
    });
  }

  const kkaBook = digest.faseFMissingByBook.find((b) => b.bookNumber === 6);
  if (kkaBook && kkaBook.missing > 0 && actions.length < 4) {
    actions.push({
      id: 'qa-generate-kka-fase-f',
      label: `Produksi Buku KKA Fase F - TKJ (Sisa ${kkaBook.missing} Bab)`,
      actionType: 'run_orchestrator',
      command:
        'Kerjakan seluruh bab yang belum dibuat di Buku 6 (Buku KKA Fase F - TKJ: Koding dan Kecerdasan Artifisial) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline, lalu simpan ke Firebase Firestore.',
    });
  }

  return actions.slice(0, 4);
}

function buildDivisionRoleAnalysisSummary(
  targetRole: EditorialDivisionId,
  digest: WorkspaceLiveDigest
): string {
  if (targetRole === 'materi_seo') {
    return (
      `Laporan **Divisi Editor Materi & SEO**:\n` +
      `- Bab dengan panjang materi < 1.450 kata: **${digest.shortWordChapters.length} bab**.\n` +
      `- Kerangka Kurikulum Fase F terisi: **${digest.faseFReadyCount}/${digest.faseFTotalCount} bab**.\n` +
      (digest.shortWordChapters.length > 0
        ? `- Prioritas pendalaman 3–5 sub-bab: ${digest.shortWordChapters
            .slice(0, 4)
            .map((c) => `**${c.title}** (${c.words} kata, skor ${c.score})`)
            .join('; ')}.`
        : `- Seluruh bab tersimpan sudah memenuhi kedalaman materi standar Erlangga.`)
    );
  }
  if (targetRole === 'visual_svg') {
    return (
      `Laporan **Divisi Visual & SVG Lab**:\n` +
      `- Bab dengan diagram \`<svg>\` belum valid / perlu penguatan: **${digest.missingSvgChapters.length} bab**.\n` +
      (digest.missingSvgChapters.length > 0
        ? `- Daftar fokus perbaikan visual: ${digest.missingSvgChapters
            .slice(0, 4)
            .map((c) => `**${c.title}** (skor ${c.score})`)
            .join('; ')}.`
        : `- Seluruh bab tersimpan sudah memiliki diagram teknis SVG yang valid.`)
    );
  }
  if (targetRole === 'qa_bank_soal') {
    return (
      `Laporan **Divisi Bank Soal**:\n` +
      `- Bab dengan soal Pilihan Ganda HOTS < 15 butir: **${digest.lowMcChapters.length} bab**.\n` +
      (digest.lowMcChapters.length > 0
        ? `- Prioritas pelengkapan 15 PG HOTS + esai + rubrik praktik: ${digest.lowMcChapters
            .slice(0, 4)
            .map((c) => `**${c.title}** (${c.mcCount}/15 PG, skor ${c.score})`)
            .join('; ')}.`
        : `- Seluruh bab tersimpan sudah memiliki paket 15 PG HOTS lengkap.`)
    );
  }
  if (targetRole === 'qa_auditor') {
    return (
      `Laporan **AI QA Auditor (5 Gerbang Erlangga)**:\n` +
      `- Tuntas **100/100**: **${digest.below100Scan.perfectCount} bab** · Skor **< 100/100**: **${digest.below100Scan.below100Count} bab** (${digest.below100Scan.auditedBelow100Count} sudah diaudit, ${digest.below100Scan.unauditedCount} belum diaudit).\n` +
      `- Siap dituntaskan (95–99/100): **${digest.below100Scan.readyToFinishCount} bab**.`
    );
  }
  return '';
}

const VALID_ACTIVE_EDITORIAL_ROLES = new Set<ActiveEditorialRoleId>([
  'orchestrator',
  'materi_seo',
  'visual_svg',
  'qa_bank_soal',
  'qa_auditor',
]);

function buildNaturalNewsroomVoices(params: {
  targetRole: EditorialDivisionId;
  digest: WorkspaceLiveDigest;
  mentionedChapters: ErlanggaCmsPost[];
  posts: ErlanggaCmsPost[];
  isExecution?: boolean;
}): EditorialReplyBubble[] {
  const { targetRole, digest, mentionedChapters, posts, isExecution = false } = params;
  const focusPost =
    mentionedChapters[0] ||
    (digest.below100Scan.suggestions[0]
      ? posts.find((p) => p.id === digest.below100Scan.suggestions[0].chapterId)
      : undefined);

  const replies: EditorialReplyBubble[] = [];

  if (focusPost) {
    const qc = evaluateFiveGateQc(focusPost);
    const words = countPostWords(focusPost);
    const label = `${focusPost.meta.nomor_bab} (${focusPost.meta.judul_bab})`;

    if (targetRole === 'all_redaksi' || targetRole === 'orchestrator' || targetRole === 'materi_seo') {
      replies.push({
        role: 'materi_seo',
        message:
          words < 1450 || !qc.hasCliBlock || !qc.hasComparisonTable
            ? `Untuk ${label}, saya cek drafnya masih ${words} kata (${focusPost.sub_bab.length} sub-bab)${!qc.hasCliBlock ? ', blok CLI belum muncul' : ''}${!qc.hasComparisonTable ? ', tabel perbandingan belum ada' : ''}. Saya siap membedah hanya sub-bab yang dangkal tanpa mengubah bagian yang sudah kuat.`
            : `Struktur ${label} sudah cukup solid (${focusPost.sub_bab.length} sub-bab, ${words} kata, CLI & tabel lengkap). Naskahnya siap dijadikan acuan langsung oleh Visual Lab dan Bank Soal.`,
      });
    }

    if (targetRole === 'all_redaksi' || targetRole === 'visual_svg') {
      replies.push({
        role: 'visual_svg',
        message: !qc.hasValidSvg || qc.breakdown.validitasSvg < 20
          ? `Siap bantu untuk ${label}. Saya akan baca dulu istilah teknis dan ${focusPost.sub_bab.length} sub-bab dari Editor Materi supaya diagram <svg viewBox="0 0 800 420"> benar-benar nyambung dengan topologi di bacaan.`
          : `Diagram <svg> pada ${label} sudah valid (${focusPost.visual_assets.length} aset). Jika ada revisi sub-bab baru, tinggal beri tahu agar label node saya selaraskan.`,
      });
    }

    if (targetRole === 'all_redaksi' || targetRole === 'qa_bank_soal') {
      replies.push({
        role: 'qa_bank_soal',
        message:
          qc.mcCount < 15
            ? `Di ${label}, Pilihan Ganda baru ${qc.mcCount}/15 butir. Setelah diagram SVG dan blok CLI final, saya akan lengkapi ke 15 PG HOTS + 5 esai yang merujuk langsung ke studi kasus dan diagram bab ini.`
            : `Bank soal ${label} sudah lengkap ${qc.mcCount} PG HOTS + ${focusPost.ulangan_akhir.esai.length} esai. Saya siap cek kesesuaian kunci & pembahasannya bila materi diperbarui.`,
      });
    }

    if (targetRole === 'all_redaksi' || targetRole === 'qa_auditor' || isExecution) {
      replies.push({
        role: 'qa_auditor',
        message:
          qc.totalScore >= 100
            ? `${label} sudah lolos penuh 100/100 lintas 5 Gerbang Erlangga—tidak perlu revisi ulang.`
            : `Catatan audit saya untuk ${label}: skor saat ini ${qc.totalScore}/100. Supaya hemat waktu, revisi cukup diarahkan ke area terlemah (${qc.weakestArea || 'gerbang yang belum penuh'}) maksimal 3 putaran tanpa mengulang bagian yang sudah lolos.`,
      });
    }
  } else {
    replies.push({
      role: 'qa_auditor',
      message: `Seluruh ${digest.totalChapters} bab tersimpan sudah mencapai 100/100. Tidak ada utang revisi di papan QC.`,
    });
    replies.push({
      role: 'materi_seo',
      message: `Kalau mau lanjut produksi, masih ada ${digest.faseFTotalCount - digest.faseFReadyCount} bab Fase F yang belum ditulis, atau kita bisa tarik arsip lama simonmurd.com lalu terbitkan ulang sebagai postingan edisi baru.`,
    });
  }

  return replies.slice(0, targetRole === 'all_redaksi' ? 4 : 2);
}

function buildDeterministicFallbackReply(params: {
  message: string;
  targetRole: EditorialDivisionId;
  digest: WorkspaceLiveDigest;
  baseIntent: ReturnType<typeof classifyDeterministicChatIntent>;
  mentionedChapters: ErlanggaCmsPost[];
  posts: ErlanggaCmsPost[];
  recentHandoffs: EditorialHandoffReport[];
  queueJobs: AgentQueueJob[];
  divisionProgress: DivisionProgressState[];
}): AgentChatResponsePayload {
  const {
    message,
    targetRole,
    digest,
    baseIntent,
    mentionedChapters,
    posts,
    recentHandoffs,
    queueJobs,
    divisionProgress,
  } = params;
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
      speakerRole: targetRole === 'all_redaksi' ? 'orchestrator' : targetRole,
      reply: `Siap, perintah antrean diterima oleh **${EDITORIAL_TARGET_LABELS[targetRole]}**.\n\n**Rencana Aksi:**\n- ${labelMap[baseIntent.queueDirective]}\n- Status antrean saat ini: ${digest.queue.queuedCount} antre, ${digest.queue.runningCount} berjalan, ${digest.queue.completedCount} selesai.`,
      quickActions,
      executionPlan: {
        kind: 'queue_directive',
        command: message,
        queueDirective: baseIntent.queueDirective,
        targetChapterIds: mentionedChapters.map((c) => c.id),
        targetDivision: targetRole,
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
    const scopedCommand = scopeCommandToDivision(message, targetRole);
    const wantsNewFromArchive = /\b(postingan\s+baru|edisi\s+baru|arsip\s+lama|tanpa\s+mengubah|tetap\s+utuh|olah\s+arsip)\b/i.test(
      message
    );
    const editorialReplies = buildNaturalNewsroomVoices({
      targetRole,
      digest,
      mentionedChapters,
      posts,
      isExecution: true,
    });
    return {
      intent: 'execute_command',
      speakerRole: targetRole,
      reply:
        `Siap, instruksi kerja langsung diterima oleh **${EDITORIAL_TARGET_LABELS[targetRole]}** dan kita jalankan secara estafet berbasis ruang kerja bab bersama.\n\n` +
        `**Rencana Eksekusi:**\n` +
        `- Divisi utama: **${EDITORIAL_TARGET_LABELS[targetRole]}**\n` +
        `- Target: ${targetNames || (baseIntent.scanMode ? `${digest.below100Scan.below100Count} bab berskor < 100/100` : 'Sesuai cakupan perintah')}\n` +
        `- Pola kerja: **Revisi tepat sasaran** (hanya menyentuh bagian/divisi yang kurang, maks. **3 siklus** per bab).\n` +
        `- Worker siap: ${digest.workforce.hadirCount} kunci Hadir (${digest.workforce.activeEngines.join(', ') || 'Auto Pool'}).`,
      editorialReplies,
      quickActions,
      executionPlan: {
        kind: 'run_orchestrator',
        command: scopedCommand,
        scanMode:
          targetIds.length > 0 && baseIntent.scanMode === 'auto_loop_100'
            ? 'apply_suggestion'
            : baseIntent.scanMode,
        targetChapterIds: targetIds.length > 0 ? targetIds : undefined,
        autoPilot: /auto[-\s]*pilot|pabrik\s*konten/i.test(message),
        includeLegacyBatch: /postingan\s+lama|legacy|modernisasi|arsip\s+lama|edisi\s+baru/i.test(message),
        legacyOutputMode: wantsNewFromArchive ? 'new_post_from_archive' : undefined,
        targetDivision: targetRole,
      },
      contextSummary: digest.summaryLine,
      providerUsed: 'deterministic-router',
    };
  }

  if (isDiagnosticProblemQuery(message)) {
    const diagResult = buildStructuredProblemDiagnosis({
      message,
      targetRole,
      digest,
      posts,
      mentionedChapters,
      recentHandoffs,
      queueJobs,
      divisionProgress,
    });
    return {
      intent: 'chat_analysis',
      speakerRole: targetRole,
      reply: diagResult.reply,
      editorialReplies: buildNaturalNewsroomVoices({
        targetRole,
        digest,
        mentionedChapters,
        posts,
      }),
      diagnostic: diagResult.diagnostic,
      quickActions: diagResult.quickActions,
      contextSummary: digest.summaryLine,
      providerUsed: 'diagnostic-analyzer',
    };
  }

  const divisionFocusBlock = buildDivisionRoleAnalysisSummary(targetRole, digest);
  const topList = digest.below100Scan.suggestions
    .slice(0, 5)
    .map(
      (s, i) =>
        `${i + 1}. **${s.nomorBab} · ${s.judulBab}** — Skor **${s.currentScore}/100** (${s.statusLabel}) · Saran: *${s.recommendedDivisionLabel}* (${s.primaryIssue})`
    )
    .join('\n');

  const reply =
    (divisionFocusBlock ? `${divisionFocusBlock}\n\n` : '') +
    `Halo! Berikut kondisi terkini meja redaksi **Simonmurd AI CMS** berdasarkan data Firestore saat ini:\n` +
    `- Total bab tersimpan: **${digest.totalChapters} bab** (**${digest.below100Scan.perfectCount}** tuntas 100/100, **${digest.below100Scan.below100Count}** skor < 100, **${digest.below100Scan.unauditedCount}** belum diaudit).\n` +
    `- Kerangka Kurikulum Fase F: **${digest.faseFReadyCount}/${digest.faseFTotalCount} bab** tersedia.\n` +
    `- Visual & Kedalaman: **${digest.missingSvgChapters.length} bab** perlu perbaikan SVG, **${digest.shortWordChapters.length} bab** < 1.450 kata, **${digest.lowMcChapters.length} bab** PG < 15.\n` +
    `- API Key & Antrean: **${digest.workforce.hadirCount} Hadir** (${digest.workforce.activeEngines.join(', ') || 'belum aktif'}), ${digest.workforce.cooldownCount} Cooldown · Antrean **${digest.queue.isPaused ? 'Dijeda' : 'Aktif'}** (${digest.queue.queuedCount} antre, ${digest.queue.completedCount} selesai).\n\n` +
    (topList
      ? `**Prioritas Perbaikan Teratas:**\n${topList}\n\nDi bawah ini masing-masing divisi juga ikut menyampaikan catatan singkatnya—tinggal pilih tombol aksi cepat atau sebutkan bab yang mau kita kerjakan dulu.`
      : `Seluruh bab tersimpan sudah mencapai skor **100/100**. Kita bisa lanjut menyusun sisa bab Fase F atau menarik arsip lama simonmurd.com untuk diterbitkan sebagai postingan edisi baru.`);

  return {
    intent: 'chat_analysis',
    speakerRole: targetRole,
    reply,
    editorialReplies: buildNaturalNewsroomVoices({
      targetRole,
      digest,
      mentionedChapters,
      posts,
    }),
    quickActions,
    contextSummary: digest.summaryLine,
    providerUsed: 'live-context-analyzer',
  };
}

export async function runKepalaAgenConversation(params: {
  message: string;
  targetRole?: EditorialDivisionId;
  history: Array<Pick<AgentConversationMessage, 'role' | 'content' | 'intent' | 'speakerRole'>>;
  posts: ErlanggaCmsPost[];
  workforce: WorkforceRosterSnapshot;
  queueJobs: AgentQueueJob[];
  queueControl: AgentQueueControlState;
  recentHandoffs?: EditorialHandoffReport[];
  divisionProgress?: DivisionProgressState[];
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
    recentHandoffs = [],
    divisionProgress = [],
    disabledSlots,
    allowCrossProviderFailover,
    sessionRepairedIds,
    sessionAuditedIds,
  } = params;

  const targetRole = normalizeEditorialTargetRole(params.targetRole);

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
  const isDiagnostic = isDiagnosticProblemQuery(message);

  const fallback = buildDeterministicFallbackReply({
    message,
    targetRole,
    digest,
    baseIntent,
    mentionedChapters,
    posts,
    recentHandoffs,
    queueJobs,
    divisionProgress,
  });

  // Direct queue control commands respond immediately with zero latency
  if (baseIntent.intent === 'queue_action') {
    return fallback;
  }

  // If no keys are currently online, return rich deterministic live analysis/diagnosis immediately
  if (workforce.hadirCount === 0) {
    return fallback;
  }

  const compactContext = {
    selectedTargetRole: targetRole,
    selectedTargetLabel: EDITORIAL_TARGET_LABELS[targetRole],
    isDiagnosticQuery: isDiagnostic,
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
    recentHandoffs: recentHandoffs.slice(0, 8).map((h) => ({
      from: EDITORIAL_ROLE_LABELS[h.fromRole],
      to: EDITORIAL_ROLE_LABELS[h.toRole],
      chapter: h.chapterTitle,
      status: h.status,
      summary: h.summary.slice(0, 140),
      errorReason: h.errorReason?.slice(0, 140),
      metrics: h.metrics,
    })),
    divisionProgress: divisionProgress.map((d) => ({
      role: d.title,
      status: d.status,
      progressPercent: d.progressPercent,
      completedCount: d.completedCount,
      revisionCount: d.revisionCount,
      activeChapter: d.activeChapterTitle,
      lastSummary: d.lastSummary.slice(0, 120),
    })),
    mentionedChapters: mentionedChapters.map((c) => {
      const m = extractPostEditorialMetrics(c);
      return {
        id: c.id,
        nomorBab: c.meta.nomor_bab,
        judulBab: c.meta.judul_bab,
        score: c.last_audit_score ?? evaluateFiveGateQc(c).totalScore,
        wordCount: m.wordCount,
        subBabCount: m.subBabCount,
        svgValid: m.svgValid,
        mcCount: m.mcCount,
      };
    }),
    verifiedDiagnosticBaseline: fallback.diagnostic || null,
  };

  const recentTurns = history.slice(-8).map((m) => ({
    role: m.role,
    speakerRole: m.speakerRole,
    intent: m.intent,
    content: String(m.content || '').slice(0, 480),
  }));

  const roleGuidanceMap: Record<EditorialDivisionId, string> = {
    all_redaksi:
      'Anda berperan sebagai Kepala Agen AI CMS yang memimpin rapat meja redaksi bersama Editor Materi & SEO, Visual & SVG Lab, Bank Soal, dan AI QA Auditor dengan gaya komunikasi yang luwes, hangat, jelas, dan kolaboratif (bukan bahasa log mesin yang kaku).',
    orchestrator:
      'Anda berperan sebagai Kepala Agen AI CMS yang sigap mengatur prioritas, delegasi estafet, revisi tepat sasaran (maks 3 siklus), dan antrean latar belakang.',
    materi_seo:
      'Anda berbicara langsung sebagai Divisi Editor Materi & SEO — fokus pada kedalaman 1.500–2.500 kata, 3–5 sub-bab, contoh CLI nyata, tabel perbandingan, dan keterbacaan SEO Blogger.',
    visual_svg:
      'Anda berbicara langsung sebagai Divisi Visual & SVG Lab — fokus menyelaraskan diagram <svg viewBox="0 0 800 420"> dengan isi sub-bab, istilah teknis, dan skenario topologi yang ditulis Editor Materi.',
    qa_bank_soal:
      'Anda berbicara langsung sebagai Divisi Bank Soal — fokus merancang 15 PG HOTS A–E, 5 esai, dan 2 praktik yang benar-benar merujuk pada isi materi, perintah CLI, dan diagram SVG bab.',
    qa_auditor:
      'Anda berbicara langsung sebagai AI QA Auditor — objektif, konstruktif, dan mengirim catatan revisi tepat sasaran hanya ke divisi/sub-bab yang nilainya belum 100/100.',
  };

  try {
    const aiRes = await sharedAiKeyPool.executeWithSmartRetry<{
      intent?: string;
      reply?: string;
      editorialReplies?: Array<{ role?: string; message?: string }>;
      shouldExecute?: boolean;
      executionCommand?: string;
      scanMode?: string;
      targetChapterIds?: string[];
      queueDirective?: string;
      diagnostic?: {
        facts?: string[];
        relatedDivision?: string;
        likelyCause?: string;
        nextStep?: string;
      };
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
      maxTokens: 2500,
      systemPrompt:
        `${roleGuidanceMap[targetRole]} ` +
        'Anda berada di Ruang Redaksi Multi-Agen Simonmurd AI CMS (buku teks kejuruan SMK TJKT standar Penerbit Erlangga). ' +
        'Gunakan bahasa Indonesia yang natural, cair, dan konstruktif layaknya tim redaksi profesional sungguhan—hindari nada robotik atau mengulang template log kaku. ' +
        'Selalu dasarkan angka dan temuan pada data nyata Firestore di konteks (JANGAN mengarang angka atau error).\n' +
        'Bedakan niat pengguna dengan akurat:\n' +
        '1. "chat_analysis": pertanyaan, diskusi, laporan status, atau diagnosa masalah (JANGAN eksekusi otomatis; berikan jawaban jelas, natural, sertakan 2-3 tanggapan singkat divisi relevan di "editorialReplies" agar terasa seperti diskusi meja redaksi nyata, dan quickActions). Bila isDiagnosticQuery true, isi "diagnostic" 3 bagian terukur.\n' +
        '2. "execute_command": perintah kerja/revisi/produksi postingan baru dari arsip lama. Jelaskan singkat rencana estafet antar-divisi (hanya revisi tepat sasaran pada bagian yang kurang), sertakan 2-3 suara kesiapan divisi di "editorialReplies", lalu set "shouldExecute": true.\n' +
        '3. "queue_action": kontrol antrean latar belakang (enqueue, pause, resume, process 1 batch).\n\n' +
        'Kembalikan HANYA JSON valid:\n' +
        '{\n' +
        '  "intent": "chat_analysis" | "execute_command" | "queue_action",\n' +
        '  "reply": "jawaban utama bahasa Indonesia yang luwes, ringkas, berbasis data aktual",\n' +
        '  "editorialReplies": [{ "role": "orchestrator" | "materi_seo" | "visual_svg" | "qa_bank_soal" | "qa_auditor", "message": "tanggapan singkat 1-2 kalimat yang natural dari sudut pandang divisi tersebut sesuai data aktual" }],\n' +
        '  "shouldExecute": boolean,\n' +
        '  "executionCommand": "instruksi delegasi bila shouldExecute true",\n' +
        '  "scanMode": "auto_loop_100" | "audit_below_100" | "apply_suggestion" | null,\n' +
        '  "targetChapterIds": ["id bab valid dari konteks jika spesifik"],\n' +
        '  "queueDirective": "pause" | "resume" | "process_batch" | "enqueue_below_100" | "enqueue_chapters" | null,\n' +
        '  "diagnostic": { "facts": ["..."], "relatedDivision": "...", "likelyCause": "...", "nextStep": "..." } | null,\n' +
        '  "quickActions": [{ "label": "teks tombol <= 52 karakter", "actionType": "run_orchestrator" | "enqueue_below_100" | "process_batch" | "pause_queue" | "resume_queue" | "open_qa", "command": "opsional", "scanMode": "opsional", "targetChapterIds": ["opsional"] }]\n' +
        '}',
      userPrompt:
        `KONTEKS NYATA RUANG REDAKSI SAAT INI:\n${JSON.stringify(compactContext)}\n\n` +
        `RIWAYAT PERCAKAPAN SEBELUMNYA:\n${JSON.stringify(recentTurns)}\n\n` +
        `PESAN PENGGUNA TERBARU (ditujukan ke ${EDITORIAL_TARGET_LABELS[targetRole]}):\n${message}`,
      parseAndValidate: (rawText) =>
        parseStructuredJsonObject<{
          intent?: string;
          reply?: string;
          editorialReplies?: Array<{ role?: string; message?: string }>;
          shouldExecute?: boolean;
          executionCommand?: string;
          scanMode?: string;
          targetChapterIds?: string[];
          queueDirective?: string;
          diagnostic?: {
            facts?: string[];
            relatedDivision?: string;
            likelyCause?: string;
            nextStep?: string;
          };
          quickActions?: Array<{
            label?: string;
            actionType?: string;
            command?: string;
            scanMode?: string;
            targetChapterIds?: string[];
          }>;
        }>(rawText, 'Respons JSON dialog Ruang Redaksi tidak valid.'),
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
        targetDivision: targetRole,
      };
    } else if (normalizedIntent === 'execute_command' && data.shouldExecute !== false) {
      const rawExecCmd = String(data.executionCommand || message).trim();
      const wantsNewFromArchive = /\b(postingan\s+baru|edisi\s+baru|arsip\s+lama|tanpa\s+mengubah|tetap\s+utuh|olah\s+arsip)\b/i.test(
        `${message} ${rawExecCmd}`
      );
      executionPlan = {
        kind: 'run_orchestrator',
        command: scopeCommandToDivision(rawExecCmd, targetRole),
        scanMode:
          parsedTargetIds.length > 0 && normalizedScanMode === 'auto_loop_100'
            ? 'apply_suggestion'
            : normalizedScanMode,
        targetChapterIds: parsedTargetIds.length > 0 ? parsedTargetIds : undefined,
        autoPilot: /auto[-\s]*pilot|pabrik\s*konten/i.test(message),
        includeLegacyBatch: /postingan\s+lama|legacy|modernisasi|arsip\s+lama|edisi\s+baru/i.test(
          `${message} ${rawExecCmd}`
        ),
        legacyOutputMode: wantsNewFromArchive ? 'new_post_from_archive' : undefined,
        targetDivision: targetRole,
      };
    }

    const parsedEditorialReplies: EditorialReplyBubble[] = Array.isArray(data.editorialReplies)
      ? data.editorialReplies
          .filter(
            (item): item is { role: ActiveEditorialRoleId; message: string } =>
              Boolean(item) &&
              typeof item.role === 'string' &&
              VALID_ACTIVE_EDITORIAL_ROLES.has(item.role as ActiveEditorialRoleId) &&
              typeof item.message === 'string' &&
              item.message.trim().length >= 8
          )
          .slice(0, 4)
          .map((item) => ({
            role: item.role,
            message: item.message.trim().slice(0, 750),
          }))
      : [];

    let mergedDiagnostic: EditorialDiagnosticBlock | undefined;
    if (isDiagnostic || data.diagnostic) {
      const aiDiag = data.diagnostic;
      const baseDiag = fallback.diagnostic;
      const parsedFacts = Array.isArray(aiDiag?.facts)
        ? aiDiag.facts.map((f) => String(f || '').trim()).filter(Boolean).slice(0, 6)
        : [];
      mergedDiagnostic = {
        facts: parsedFacts.length > 0 ? parsedFacts : baseDiag?.facts || [digest.summaryLine],
        relatedDivision:
          String(aiDiag?.relatedDivision || '').trim() ||
          baseDiag?.relatedDivision ||
          EDITORIAL_TARGET_LABELS[targetRole],
        likelyCause:
          String(aiDiag?.likelyCause || '').trim() ||
          baseDiag?.likelyCause ||
          'Perlu verifikasi metrik pada bab berskor < 100/100.',
        nextStep:
          String(aiDiag?.nextStep || '').trim() ||
          baseDiag?.nextStep ||
          'Jalankan perbaikan terfokus atau periksa detail pada AI QA Auditor.',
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
            chapterId:
              qa.actionType === 'open_qa' && Array.isArray(qa.targetChapterIds) && qa.targetChapterIds[0]
                ? String(qa.targetChapterIds[0])
                : undefined,
          }))
      : [];

    return {
      intent: normalizedIntent,
      speakerRole: targetRole,
      reply: replyText.slice(0, 7500),
      editorialReplies:
        parsedEditorialReplies.length > 0 ? parsedEditorialReplies : fallback.editorialReplies,
      diagnostic: mergedDiagnostic,
      quickActions: parsedQuickActions.length > 0 ? parsedQuickActions : fallback.quickActions,
      executionPlan,
      contextSummary: digest.summaryLine,
      providerUsed: `${aiRes.engine.toUpperCase()} (${aiRes.slotId})`,
    };
  } catch {
    return fallback;
  }
}
