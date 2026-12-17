import { createHash } from 'node:crypto';
import type {
  ActiveEditorialRoleId,
  AgentDelegationLog,
  AiProviderId,
  ApiKeySlotId,
  Below100ScanSummary,
  Below100WorkSuggestion,
  DivisionProgressState,
  EditorialHandoffReport,
  ErlanggaCmsPost,
  ErlanggaVisualAsset,
  OrchestratorRetryItem,
} from '../src/types/erlanggaCms.ts';
import {
  EditorialDivisionTracker,
  MAX_EDITORIAL_REVISION_CYCLES,
  detectWeakestDivisionFromPost,
  evaluateAuditRevisionVerdict,
  extractPostEditorialMetrics,
} from './editorialHandoffTracker.ts';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  matchCatalogItemToPost,
  type FaseFCatalogChapter,
} from '../src/data/tjktFaseFCatalog.ts';
import {
  sharedAiKeyPool,
  type PoolAttemptTrace,
} from './aiKeyPool.ts';
import { generateCompleteFaseFChapter } from './faseFGenerator.ts';
import {
  buildNewPostIdFromLegacy,
  buildSharedBabWorkspaceBrief,
  buildSurgicalRevisionPlan,
  formatSharedBriefForBankSoal,
  formatSharedBriefForVisualLab,
  runFiveGateErlanggaPipeline,
  type FiveGateLegacySource,
  type LegacyEditionOutputMode,
} from './fiveGatePipeline.ts';
import type { WorkforceRosterSnapshot } from '../src/types/erlanggaCms.ts';
import {
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
  countPostWords,
  evaluateFiveGateQc,
  scanChaptersBelow100,
} from '../src/utils/cmsQaAudit.ts';
import {
  applyBankSoalToPost,
  ensureFifteenBankSoalQuestions,
  mergeBankSoalMcqBatches,
  normalizeGeneratedBankSoal,
} from '../src/utils/bankSoalGenerator.ts';
import { sanitizeTheorySvg } from '../src/utils/svgSanitizer.ts';
import { buildContextualNetworkSvgFallback } from '../src/utils/svgFallbackGenerator.ts';
import { stripHtmlToTheoryText } from '../src/utils/articleDiagramAssembler.ts';
import {
  applyTargetedEditPatch,
  parseStructuredJsonObject,
  type TargetedEditPatch,
} from '../src/utils/targetedEditMerge.ts';

export type OrchestratorAction =
  | 'audit'
  | 'fix_svg'
  | 'bank_soal'
  | 'optimize_materi_seo'
  | 'targeted_edit'
  | 'generate_fase_f_chapter'
  | 'remaster_legacy';

export interface OrchestratorTask {
  chapterId: string;
  catalogId?: string;
  agentRole:
    | 'materi_seo'
    | 'visual_svg'
    | 'qa_bank_soal'
    | 'fase_f_generator'
    | 'legacy_remaster';
  action: OrchestratorAction;
  providerPreference: 'auto' | AiProviderId;
  instruction: string;
  legacySource?: FiveGateLegacySource;
}

export type OrchestratorStreamEvent =
  | {
      type: 'plan';
      runId: string;
      summary: string;
      stepsCount: number;
      plannerKeySlot: string;
    }
  | {
      type: 'log';
      log: Omit<AgentDelegationLog, 'ownerUid'>;
    }
  | {
      type: 'post_updated';
      post: ErlanggaCmsPost;
      sourceModel: string;
    }
  | {
      type: 'retry_queue';
      retryQueue: OrchestratorRetryItem[];
    }
  | {
      type: 'workforce';
      workforce: WorkforceRosterSnapshot;
    }
  | {
      type: 'below100_scan';
      scan: Below100ScanSummary;
    }
  | {
      type: 'handoff';
      handoff: Omit<EditorialHandoffReport, 'ownerUid'>;
    }
  | {
      type: 'division_progress';
      divisions: DivisionProgressState[];
    }
  | {
      type: 'done';
      runId: string;
      updatedCount: number;
      failedCount?: number;
      retryQueue?: OrchestratorRetryItem[];
      summary: string;
    }
  | {
      type: 'error';
      message: string;
    };

const INTER_CHAPTER_COOLDOWN_MS = 2500;
const RECOVERY_PASS_COOLDOWN_MS = 3500;

async function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0 || signal?.aborted) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function invokeProviderPrompt(params: {
  preferredProvider: 'auto' | AiProviderId;
  allowCrossProviderFailover: boolean;
  disabledSlots: Set<string>;
  systemPrompt: string;
  userPrompt: string;
  jsonMode?: boolean;
  maxTokens?: number;
  onFailover: (trace: PoolAttemptTrace) => void;
}): Promise<{ text: string; provider: AiProviderId; slotId: ApiKeySlotId; model: string }> {
  const res = await sharedAiKeyPool.executeWithSmartRetry<string>({
    preferredProvider: params.preferredProvider,
    allowCrossProviderFailover: params.allowCrossProviderFailover,
    disabledSlots: params.disabledSlots,
    maxAttempts: 4,
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    jsonMode: params.jsonMode,
    maxTokens: params.maxTokens,
    onFailover: (trace) => {
      if (trace.outcome === 'failover') {
        params.onFailover(trace);
      }
    },
  });

  return {
    text: res.text,
    provider: res.provider,
    slotId: res.slotId,
    model: `${res.engine}:${res.model}`,
  };
}

export function buildFaseFCatalogSnapshot(posts: ErlanggaCmsPost[]) {
  const chapterMatchMap = new Map<string, ErlanggaCmsPost | null>();
  for (const item of TJKT_FASE_F_CATALOG) {
    chapterMatchMap.set(item.id, matchCatalogItemToPost(item, posts));
  }

  const books = TJKT_FASE_F_BOOKS.map((book) => {
    const chapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === book.bookNumber);
    const ready = chapters.filter((c) => Boolean(chapterMatchMap.get(c.id))).length;
    return {
      bookNumber: book.bookNumber,
      title: book.title,
      total: chapters.length,
      ready,
      missing: chapters.length - ready,
    };
  });

  const chapters = TJKT_FASE_F_CATALOG.map((item) => {
    const matched = chapterMatchMap.get(item.id);
    const status = matched ? 'tersedia' : 'belum_dibuat';
    return {
      catalogId: item.id,
      bookNumber: item.bookNumber,
      nomorBab: item.nomorBab,
      chapterNumber: item.chapterNumber,
      title: item.title,
      status,
      matchedPostId: matched?.id || null,
    };
  });

  return { books, chapters, chapterMatchMap };
}

export function buildFaseFCatalogPlan(
  command: string,
  posts: ErlanggaCmsPost[]
): { summary: string; tasks: OrchestratorTask[] } | null {
  const lower = command.toLowerCase();
  const mentionsKkaUmumBook =
    /\b(buku\s*8|kka\s+(?:fase\s*f\s*[-–·]?\s*)?(?:versi\s+)?umum|kka\s+umum|dasar[\s-]+dasar\s+koding\s+dan\s+kecerdasan\s+artifisial)\b/i.test(
      lower
    );
  const mentionsKkaBook =
    (/\b(buku\s+kka|kka\s+fase\s*f|koding\s+dan\s+kecerdasan\s+artifisial|kka\s*[-–]\s*tkj|kka\s+tkj|buku\s*6)\b/i.test(
      lower
    ) &&
      (!mentionsKkaUmumBook || /\b(buku\s*6|tkj)\b/i.test(lower)));
  const mentionsDasarTjktFaseEBook =
    /\b(buku\s*7|buku\s+dasar[\s-]+dasar\s+tjkt|dasar[\s-]+dasar\s+tjkt\s+fase\s*e|tjkt\s+fase\s*e|fase\s*e\s*[-–·]?\s*kelas\s*x|7\s*bab\s+(?:dasar|fase\s*e|tjkt))\b/i.test(
      lower
    );
  const mentionsFaseFScope =
    mentionsKkaUmumBook ||
    mentionsKkaBook ||
    mentionsDasarTjktFaseEBook ||
    /\b(fase\s*f|45\s*bab|59\s*bab|66\s*bab|72\s*bab|14\s*bab|semua\s*buku|kerangka\s*kurikulum|buku\s*[1-8]|generate\s+massal|susun\s+bab|buat(?:kan)?\s+(?:semua\s+)?bab|lengkapi|belum\s+dibuat|lanjutkan\s+sisa|retry\s*queue|antrean\s+ulang|auto[-\s]?pilot|pabrik\s*konten|produksi\s+(?:buku|bab))\b/i.test(
      lower
    );

  if (!mentionsFaseFScope) return null;

  // Detect if user asks to audit/edit existing Kelas X posts rather than generate catalog chapters
  const isPureExistingEdit =
    /\bkelas\s*x\b/i.test(lower) &&
    !mentionsDasarTjktFaseEBook &&
    !mentionsKkaUmumBook &&
    !/\bkelas\s*xi\b|\bkelas\s*xii\b|\bfase\s*f\b|\bbuku\s*[1-8]\b|\bkka\b/i.test(lower);
  if (isPureExistingEdit) return null;

  const { chapterMatchMap } = buildFaseFCatalogSnapshot(posts);

  // Extract explicit book numbers and ranges (e.g. "Buku 3", "Buku 1 sampai 6", "Buku 7", "Buku 8", "Buku KKA Umum")
  const requestedBooks = new Set<number>();
  for (const m of lower.matchAll(/\bbuku\s*(?:ke[-\s]*)?([1-8])\s*(?:-|–|sampai(?:\s+dengan)?|s\.?d\.?|hingga|to)\s*(?:buku\s*(?:ke[-\s]*)?)?([1-8])\b/gi)) {
    const start = Math.min(Number(m[1]), Number(m[2]));
    const end = Math.max(Number(m[1]), Number(m[2]));
    for (let b = start; b <= end; b++) requestedBooks.add(b);
  }
  for (const m of lower.matchAll(/\bbuku\s*(?:ke[-\s]*)?([1-8])\b/gi)) {
    requestedBooks.add(Number(m[1]));
  }
  if (mentionsKkaBook) {
    requestedBooks.add(6);
  }
  if (mentionsDasarTjktFaseEBook) {
    requestedBooks.add(7);
  }
  if (mentionsKkaUmumBook) {
    requestedBooks.add(8);
  }
  if (/\b(?:semua\s+buku|seluruh\s+buku|8\s+buku|72\s+bab)\b/i.test(lower)) {
    requestedBooks.clear();
  } else if (/\b(?:7\s+buku|66\s+bab)\b/i.test(lower) && !requestedBooks.has(8)) {
    requestedBooks.clear();
    for (let b = 1; b <= 7; b++) requestedBooks.add(b);
  } else if (/\b(?:[56]\s+buku|45\s+bab|59\s+bab)\b/i.test(lower) && !requestedBooks.has(7) && !requestedBooks.has(8)) {
    requestedBooks.clear();
    for (let b = 1; b <= 6; b++) requestedBooks.add(b);
  }

  // Extract explicit chapter numbers and ranges (e.g. "Bab 9", "Bab 1-14", "Bab 5 sampai 14")
  const requestedBabNums = new Set<number>();
  for (const m of lower.matchAll(/\bbab\s*(?:ke[-\s]*)?(\d{1,2})\s*(?:-|–|sampai(?:\s+dengan)?|s\.?d\.?|hingga|to)\s*(?:bab\s*(?:ke[-\s]*)?)?(\d{1,2})\b/gi)) {
    const start = Math.max(1, Math.min(Number(m[1]), Number(m[2])));
    const end = Math.min(16, Math.max(Number(m[1]), Number(m[2])));
    for (let c = start; c <= end; c++) requestedBabNums.add(c);
  }
  for (const m of lower.matchAll(/\bbab\s*(?:ke[-\s]*)?(\d{1,2})\b/gi)) {
    requestedBabNums.add(Number(m[1]));
  }

  const wantsMissingOnly =
    /\b(belum\s*dibuat|sisa|kurang|lanjutkan|missing|lengkap[ia]|bertahap)\b/i.test(lower) ||
    requestedBabNums.size === 0;
  const forceIncludeMatched =
    requestedBabNums.size > 0 &&
    /\b(ulang|perbaiki|error|gagal|macet|buat\s*ulang|regenerat|json|bab\s+\d+)\b/i.test(lower);

  let candidates: FaseFCatalogChapter[] = TJKT_FASE_F_CATALOG.filter((item) => {
    if (requestedBooks.size > 0 && !requestedBooks.has(item.bookNumber)) return false;
    if (requestedBabNums.size > 0 && !requestedBabNums.has(item.chapterNumber)) return false;
    if (forceIncludeMatched) return true;
    if (wantsMissingOnly) {
      return !chapterMatchMap.get(item.id);
    }
    return true;
  });

  // Fallback: if user explicitly mentioned a single chapter number (e.g. "Bab 9 Buku 3") and it existed
  if (candidates.length === 0 && requestedBabNums.size > 0) {
    candidates = TJKT_FASE_F_CATALOG.filter(
      (item) =>
        (requestedBooks.size === 0 || requestedBooks.has(item.bookNumber)) &&
        requestedBabNums.has(item.chapterNumber)
    );
  }

  // Respect explicit batch count limit if user wrote e.g. "5 bab berikutnya"
  const limitMatch = lower.match(/\b(\d{1,2})\s+bab\s+(?:berikutnya|saja|pertama|teratas|maksimal)\b/i);
  if (limitMatch) {
    const cap = Math.max(1, Math.min(60, Number(limitMatch[1])));
    candidates = candidates.slice(0, cap);
  }

  if (candidates.length === 0) return null;

  const providerPref: 'auto' | AiProviderId = /groq|gpt-oss|openai|chatgpt/i.test(lower) &&
    !/semua|lintas|otomatis/i.test(lower)
    ? 'openai'
    : 'auto';

  const tasks: OrchestratorTask[] = candidates.map((item) => ({
    chapterId: item.id,
    catalogId: item.id,
    agentRole: 'fase_f_generator',
    action: 'generate_fase_f_chapter',
    providerPreference: providerPref,
    instruction: command,
  }));

  const bookDesc =
    requestedBooks.size === 1 && requestedBooks.has(8)
      ? 'Buku 8 · KKA Fase F - Versi Umum (SMA/MA/SMK/MAK, 6 Bab)'
      : requestedBooks.size === 1 && requestedBooks.has(7)
      ? 'Buku 7 · Dasar-Dasar TJKT Fase E - Kelas X (7 Bab)'
      : requestedBooks.size === 1 && requestedBooks.has(6)
      ? 'Buku 6 · KKA Fase F - TKJ (14 Bab)'
      : requestedBooks.size > 0
      ? `Buku ${Array.from(requestedBooks).sort().join(', ')}`
      : 'Kurikulum TJKT & KKA (Buku 1–8)';

  return {
    summary: `Rencana delegasi massal ${bookDesc}: ${tasks.length} bab akan disusun lengkap melewati 5-Gate Pipeline (3–5 sub-bab, kode/CLI, SVG & 15 Soal HOTS) dan disimpan otomatis ke Firebase Firestore.`,
    tasks,
  };
}

function buildDeterministicFallbackPlan(
  command: string,
  posts: ErlanggaCmsPost[],
  activePostId?: string
): { summary: string; tasks: OrchestratorTask[] } {
  const faseFPlan = buildFaseFCatalogPlan(command, posts);
  if (faseFPlan) return faseFPlan;

  const lower = command.toLowerCase();

  let filtered = [...posts];
  if (/\bbab\s+aktif\b/i.test(lower) && activePostId) {
    filtered = posts.filter((p) => p.id === activePostId);
  } else {
    if (/\bkelas\s*x\b/i.test(lower) && !/\bkelas\s*xi\b/i.test(lower)) {
      const kX = filtered.filter((p) =>
        /kelas\s*x\b|kjd|ddpk|dasar-dasar/i.test(
          `${p.meta.mapel} ${p.meta.judul_bab} ${p.meta.labels.join(' ')}`
        )
      );
      if (kX.length > 0) filtered = kX;
    } else if (/\bkelas\s*xi\b/i.test(lower)) {
      const kXi = filtered.filter((p) =>
        /kelas\s*xi\b|fase\s*f|tjkn|asj/i.test(
          `${p.meta.mapel} ${p.meta.judul_bab} ${p.meta.labels.join(' ')}`
        )
      );
      if (kXi.length > 0) filtered = kXi;
    }

    const scoreMatch = lower.match(/(?:di\s*bawah|kurang\s*dari|<)\s*(\d{2,3})/);
    if (scoreMatch) {
      const threshold = Number(scoreMatch[1]);
      filtered = filtered.filter((p) => {
        const score = p.last_audit_score ?? buildProBloggerAuditReport(p).publicationScore;
        return score < threshold;
      });
    }
  }

  if (filtered.length === 0) {
    filtered = activePostId
      ? posts.filter((p) => p.id === activePostId).slice(0, 1)
      : posts.slice(0, 2);
  }
  filtered = filtered.slice(0, 4);

  const wantsAudit = /\baudit|skor|cek|periksa\b/i.test(lower);
  const wantsSvg = /\bsvg|visual|diagram|gambar\b/i.test(lower);
  const wantsQuiz = /\bsoal|bank soal|ulangan|kuis|pg|esai\b/i.test(lower);
  const wantsMateri = /\bmateri|seo|uraian|rangkuman|contoh|kasus|perbaiki semua\b/i.test(lower);

  const svgProvider: 'auto' | AiProviderId = /svg[^,.]*claude|claude[^,.]*svg/i.test(lower)
    ? 'claude'
    : /svg[^,.]*(chatgpt|openai)|(?:chatgpt|openai)[^,.]*svg/i.test(lower)
    ? 'openai'
    : /claude/i.test(lower) && !/chatgpt|openai/i.test(lower)
    ? 'claude'
    : 'auto';

  const quizProvider: 'auto' | AiProviderId = /(?:soal|kuis)[^,.]*(chatgpt|openai)|(?:chatgpt|openai)[^,.]*(?:soal|kuis)/i.test(lower)
    ? 'openai'
    : /(?:soal|kuis)[^,.]*claude/i.test(lower)
    ? 'claude'
    : /chatgpt|openai/i.test(lower) && !/claude/i.test(lower)
    ? 'openai'
    : 'auto';

  const tasks: OrchestratorTask[] = [];
  for (const ch of filtered) {
    if (wantsAudit) {
      tasks.push({
        chapterId: ch.id,
        agentRole: 'qa_bank_soal',
        action: 'audit',
        providerPreference: 'gemini',
        instruction: command,
      });
    }
    if (wantsMateri) {
      tasks.push({
        chapterId: ch.id,
        agentRole: 'materi_seo',
        action: 'optimize_materi_seo',
        providerPreference: 'auto',
        instruction: command,
      });
    }
    if (wantsSvg) {
      tasks.push({
        chapterId: ch.id,
        agentRole: 'visual_svg',
        action: 'fix_svg',
        providerPreference: svgProvider,
        instruction: command,
      });
    }
    if (wantsQuiz) {
      tasks.push({
        chapterId: ch.id,
        agentRole: 'qa_bank_soal',
        action: 'bank_soal',
        providerPreference: quizProvider,
        instruction: command,
      });
    }
    if (!wantsAudit && !wantsMateri && !wantsSvg && !wantsQuiz) {
      tasks.push({
        chapterId: ch.id,
        agentRole: 'materi_seo',
        action: 'targeted_edit',
        providerPreference: 'auto',
        instruction: command,
      });
    }
  }

  return {
    summary: `Rencana delegasi untuk ${filtered.length} bab (${tasks.length} sub-tugas spesialis).`,
    tasks: tasks.slice(0, 12),
  };
}

export type Below100ScanMode = 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';

function detectRequestedBelow100Mode(
  command: string,
  explicitMode?: Below100ScanMode,
  targetChapterIds?: string[]
): Below100ScanMode | undefined {
  if (explicitMode) return explicitMode;
  if (Array.isArray(targetChapterIds) && targetChapterIds.length > 0) {
    return 'apply_suggestion';
  }
  const lower = command.toLowerCase();
  const mentions100OrBelow =
    /(?:skor\s*(?:<|di\s*bawah|kurang\s*dari)\s*100|belum\s*100|menuju\s*100|capai\s*100|tuntaskan.*100|audit\s*(?:&|dan)\s*saran.*100|saran\s*pekerjaan.*100|<\s*100)/i.test(
      lower
    );
  if (!mentions100OrBelow) return undefined;

  const isAuditOnlyCommand =
    /\b(audit\s*(?:&|dan)\s*saran|saran\s*pekerjaan|pindai\s+saja|daftar\s+saran|identifikasi)\b/i.test(
      lower
    ) &&
    !/\b(tuntaskan|auto[-\s]*tuntaskan|perbaiki\s+semua|kerjakan\s+(?:secara\s+)?(?:otomatis|berulang|berkelanjutan)|sampai\s+(?:semua\s+)?100|loop\s+perbaikan)\b/i.test(
      lower
    );

  return isAuditOnlyCommand ? 'audit_below_100' : 'auto_loop_100';
}

function splitLongHtmlParagraphs(html: string): string {
  return String(html || '').replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (full, inner: string) => {
    const plain = stripHtmlToTheoryText(inner);
    const words = plain.split(/\s+/).filter(Boolean);
    if (words.length <= 105) return full;
    const sentences = plain.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length <= 1) {
      const mid = Math.ceil(words.length / 2);
      return `<p>${words.slice(0, mid).join(' ')}</p>\n<p>${words.slice(mid).join(' ')}</p>`;
    }
    const chunks: string[] = [];
    let current = '';
    for (const s of sentences) {
      const candidate = current ? `${current} ${s}` : s;
      if (candidate.split(/\s+/).length > 85 && current) {
        chunks.push(`<p>${current}</p>`);
        current = s;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(`<p>${current}</p>`);
    return chunks.join('\n');
  });
}

function normalizeSeoAndRubricGuards(post: ErlanggaCmsPost): ErlanggaCmsPost {
  let judulBab = String(post.meta.judul_bab || '').trim();
  if (judulBab.length < 25) {
    judulBab = `${judulBab} — Modul Praktik ${post.meta.mapel || 'TJKT SMK'}`.slice(0, 75);
  } else if (judulBab.length > 80) {
    judulBab = `${judulBab.slice(0, 74).trim()}`;
  }

  let seoDesc = String(post.meta.seo_description || '').trim();
  if (seoDesc.length < 70 || seoDesc.length > 165) {
    const baseDesc = `${judulBab}: panduan lengkap konsep, konfigurasi CLI, studi kasus industri, diagram visual, dan latihan soal HOTS ${post.meta.mapel || 'TJKT'}.`;
    seoDesc = baseDesc.slice(0, 152).trim();
    if (seoDesc.length < 70) {
      seoDesc = `${seoDesc} Standar kurikulum SMK TJKT siap praktik laboratorium.`.slice(0, 152);
    }
  }

  const labels = Array.isArray(post.meta.labels) ? [...post.meta.labels].filter(Boolean) : [];
  if (!labels.includes('TJKT')) labels.push('TJKT');
  if (labels.length < 2) labels.push('Kurikulum Merdeka');

  const kdPengetahuan =
    String(post.meta.kd_pengetahuan || '').trim() ||
    `Memahami prinsip kerja, standar teknis, dan analisis kasus pada materi ${judulBab}.`;
  const kdKeterampilan =
    String(post.meta.kd_keterampilan || '').trim() ||
    `Mengimplementasikan, mengonfigurasi, dan menguji ${judulBab} sesuai prosedur K3LH & SOP industri.`;

  const teksPengantar =
    String(post.pendahuluan?.teks_pengantar || '').trim().length >= 50
      ? post.pendahuluan.teks_pengantar.trim()
      : `Pada ${post.meta.nomor_bab} (${judulBab}), peserta didik mempelajari konsep fundamental hingga implementasi lapangan pada sistem jaringan dan layanan TJKT modern berbasis standar industri.`;
  const pertanyaanPemantik =
    String(post.pendahuluan?.pertanyaan_pemantik || '').trim().length >= 10
      ? post.pendahuluan.pertanyaan_pemantik.trim()
      : `Bagaimana peran strategis ${judulBab} dalam menjaga keandalan, keamanan, dan performa infrastruktur jaringan skala produksi?`;

  const subBabs = post.sub_bab.map((sub, idx) => {
    const cleanedHtml = splitLongHtmlParagraphs(sub.uraian_html || '');
    const ensuredSoal =
      String(sub.contoh_soal?.soal || '').trim().length >= 15
        ? sub.contoh_soal.soal.trim()
        : `Analisislah skenario penerapan ${sub.judul_sub} pada jaringan laboratorium sekolah dan tentukan parameter konfigurasi utamanya.`;
    const ensuredPenyelesaian =
      String(sub.contoh_soal?.penyelesaian || '').trim().length >= 15
        ? sub.contoh_soal.penyelesaian.trim()
        : `Identifikasi kebutuhan layanan, terapkan parameter ${sub.judul_sub} sesuai standar SOP, lalu lakukan verifikasi konektivitas serta pencatatan log hasil uji.`;
    const ensuredInfoTik =
      String(sub.info_tik || '').trim().length >= 15
        ? sub.info_tik.trim()
        : `Tips Praktik ${sub.kode_sub || String.fromCharCode(65 + idx)}: Dokumentasikan setiap perubahan konfigurasi dan lakukan pengujian bertahap sebelum diterapkan ke jaringan produksi.`;
    const ensuredArtiKata =
      Array.isArray(sub.arti_kata) && sub.arti_kata.length > 0
        ? sub.arti_kata
        : [
            {
              istilah: sub.judul_sub.split(/\s+/).slice(0, 2).join(' ') || 'Parameter Teknis',
              definisi: `Komponen atau aturan kunci yang menentukan cara kerja ${sub.judul_sub} pada infrastruktur TJKT.`,
            },
          ];
    const hasActivity =
      (sub.zona_aktivitas?.uji_pengetahuan?.length || 0) +
        (sub.zona_aktivitas?.praktikum?.length || 0) +
        (sub.zona_aktivitas?.eksperimen?.length || 0) >=
      1;
    const ensuredZona = hasActivity
      ? sub.zona_aktivitas
      : {
          uji_pengetahuan: [`Jelaskan prinsip kerja dan parameter utama pada ${sub.judul_sub}.`],
          praktikum: [`Praktikkan skenario ${sub.judul_sub} pada perangkat/simulator lab TJKT.`],
          eksperimen: [],
        };

    return {
      ...sub,
      uraian_html: cleanedHtml,
      info_tik: ensuredInfoTik,
      arti_kata: ensuredArtiKata,
      contoh_soal: {
        soal: ensuredSoal,
        penyelesaian: ensuredPenyelesaian,
      },
      zona_aktivitas: ensuredZona,
    };
  });

  const existingRangkuman = (post.rangkuman || []).map((r) => r.trim()).filter((r) => r.length >= 10);
  const rangkuman = [...existingRangkuman];
  const fallbackSummaryPoints = [
    `${judulBab} menuntut pemahaman konsep arsitektur sekaligus ketepatan konfigurasi teknis sesuai SOP.`,
    `Setiap tahap implementasi pada Sub-Bab ${subBabs.map((s) => s.kode_sub).join(', ')} wajib diverifikasi melalui pengujian terukur.`,
    `Penggunaan parameter standar, tabel pembanding, dan perintah CLI membantu mempercepat troubleshooting di lapangan.`,
    `Dokumentasi topologi dan hasil uji merupakan bagian integral dari standar kerja profesional TJKT.`,
  ];
  for (const pt of fallbackSummaryPoints) {
    if (rangkuman.length >= 4) break;
    if (!rangkuman.includes(pt)) rangkuman.push(pt);
  }

  return {
    ...post,
    meta: {
      ...post.meta,
      judul_bab: judulBab,
      seo_description: seoDesc,
      labels,
      kd_pengetahuan: kdPengetahuan,
      kd_keterampilan: kdKeterampilan,
    },
    pendahuluan: {
      teks_pengantar: teksPengantar,
      pertanyaan_pemantik: pertanyaanPemantik,
    },
    sub_bab: subBabs,
    rangkuman,
  };
}

function buildInlineConceptSvgFallback(
  title: string,
  subtitle: string,
  kodeSub: string,
  mapel = ''
): string {
  return buildContextualNetworkSvgFallback({
    title,
    subtitle,
    mapel,
    kodeSub: kodeSub || 'A',
  });
}

export async function runMultiAgentOrchestration(params: {
  command: string;
  posts: ErlanggaCmsPost[];
  activePostId?: string;
  autoPilot?: boolean;
  legacyPosts?: FiveGateLegacySource[];
  legacyOutputMode?: LegacyEditionOutputMode;
  targetChapterIds?: string[];
  scanMode?: Below100ScanMode;
  disabledSlots: Set<string>;
  allowCrossProviderFailover: boolean;
  svgSystemInstruction: string;
  scopeSvgDefsIds: (svg: string) => string;
  signal?: AbortSignal;
  emit: (event: OrchestratorStreamEvent) => void;
}): Promise<void> {
  const {
    command,
    posts,
    activePostId,
    autoPilot = false,
    legacyPosts = [],
    legacyOutputMode,
    targetChapterIds,
    scanMode,
    disabledSlots,
    allowCrossProviderFailover,
    svgSystemInstruction,
    scopeSvgDefsIds,
    signal,
    emit,
  } = params;

  const runId = `run-${Date.now()}-${createHash('sha1').update(command).digest('hex').slice(0, 6)}`;
  const mkLogId = (idx: number) => `log-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
  let logSeq = 0;

  const tracker = new EditorialDivisionTracker({
    runId,
    onHandoff: (handoff) => emit({ type: 'handoff', handoff }),
    onProgress: (divisions) => emit({ type: 'division_progress', divisions }),
  });
  tracker.updateDivision('orchestrator', {
    status: 'bekerja',
    activeTask: command.slice(0, 140),
    progressPercent: 10,
    lastSummary: 'Menganalisis instruksi redaksi dan membagi tugas ke 4 divisi spesialis.',
  });

  const emitWorkforceSnapshot = () => {
    emit({
      type: 'workforce',
      workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSlots),
    });
  };
  emitWorkforceSnapshot();

  const faseFSnapshot = buildFaseFCatalogSnapshot(posts);
  const catalogSummary = posts.slice(0, 45).map((p) => {
    const report = p.last_audit_report || buildProBloggerAuditReport(p);
    return {
      id: p.id,
      nomor_bab: p.meta.nomor_bab,
      judul_bab: p.meta.judul_bab,
      mapel: p.meta.mapel,
      labels: p.meta.labels,
      is_active: p.id === activePostId,
      publicationScore: report.publicationScore,
      hasHeroSvg: p.visual_assets.some((v) => v.placement === 'hero' && v.type === 'SVG'),
      subBabCount: p.sub_bab.length,
      pgCount: p.ulangan_akhir.pilihan_ganda.length,
      esaiCount: p.ulangan_akhir.esai.length,
    };
  });

  const missingFaseFSummary = faseFSnapshot.chapters
    .filter((c) => c.status === 'belum_dibuat')
    .map((c) => `${c.catalogId} [Buku ${c.bookNumber} ${c.nomorBab}: ${c.title}]`);

  const initialRoster = sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSlots);
  emit({
    type: 'log',
    log: {
      id: mkLogId(++logSeq),
      runId,
      command,
      agentRole: 'orchestrator',
      provider: 'gemini',
      keySlotId: 'WORKFORCE_POOL',
      status: 'running',
      detail: `Kepala Agen memantau ${initialRoster.hadirCount} kunci Hadir, ${initialRoster.cooldownCount} Cooldown, ${initialRoster.offlineCount} Offline (${45 - missingFaseFSummary.length}/45 bab Fase F siap${legacyPosts.length > 0 ? `, ${legacyPosts.length} postingan lama Blogger dimuat` : ''})...`,
      timestampIso: new Date().toISOString(),
    },
  });

  let planSummary = '';
  let tasks: OrchestratorTask[] = [];
  let plannerSlot = 'SMART_PLANNER';

  const resolvedScanMode = detectRequestedBelow100Mode(command, scanMode, targetChapterIds);

  // Mode A / Mode B: Continuous < 100/100 Scan, Recommendations, & Multi-Round Auto-Upgrade
  if (resolvedScanMode) {
    const workingMap = new Map<string, ErlanggaCmsPost>(posts.map((p) => [p.id, p]));
    const updatedIds = new Set<string>();
    const repairedInRunIds = new Set<string>();
    const auditedInRunIds = new Set<string>();
    const retryQueue: OrchestratorRetryItem[] = [];
    const targetIdSet = new Set(Array.isArray(targetChapterIds) ? targetChapterIds : []);

    const getAllWorkingPosts = (): ErlanggaCmsPost[] => Array.from(workingMap.values());

    const upgradeChapterTo100 = async (
      currentPost: ErlanggaCmsPost,
      suggestion: Below100WorkSuggestion,
      roundNum: number,
      maxCyclesForRun: number
    ): Promise<{
      post: ErlanggaCmsPost;
      primaryProvider: AiProviderId;
      primarySlot: string;
      divisionsUsed: string[];
      verdictStatus: EditorialHandoffReport['status'];
      needsManualReview: boolean;
      reviewReason?: string;
    }> => {
      let working = normalizeSeoAndRubricGuards(currentPost);
      let primaryProvider: AiProviderId = 'gemini';
      let primarySlot = 'QA_SYNC';
      const divisionsUsed: string[] = [];
      const chapterLabel = `${working.meta.nomor_bab} · ${working.meta.judul_bab}`;
      let lastFallbackError = '';

      const onSubFailover = (role: string) => (trace: PoolAttemptTrace) => {
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: role,
            provider: trace.provider,
            keySlotId: trace.slotId,
            chapterId: working.id,
            chapterTitle: chapterLabel,
            status: 'failover',
            detail: trace.message,
            timestampIso: new Date().toISOString(),
          },
        });
      };

      const initialPlan = buildScore100ActionPlan(working);
      const initialFiveGate = evaluateFiveGateQc(working, { baseReport: initialPlan.report });
      const textGaps = initialPlan.gaps.filter((g) => g.fixTool === 'ai_text_seo');
      const needsMateri =
        working.sub_bab.length < 3 ||
        initialFiveGate.wordCount < 1450 ||
        !initialFiveGate.hasCliBlock ||
        !initialFiveGate.hasComparisonTable ||
        (working.rangkuman || []).length < 4 ||
        initialFiveGate.breakdown.akurasiTeknis < 25 ||
        initialFiveGate.breakdown.pedagogiErlangga < 20 ||
        initialFiveGate.breakdown.bahasaHtml < 15 ||
        textGaps.length > 0;

      const firstDivision: ActiveEditorialRoleId = needsMateri
        ? 'materi_seo'
        : suggestion.recommendedDivision;
      tracker.recordHandoff({
        fromRole: 'orchestrator',
        toRole: firstDivision,
        chapterId: working.id,
        chapterTitle: chapterLabel,
        status: roundNum > 1 ? 'revisi' : 'selesai',
        summary: `Menugaskan siklus ${roundNum}/${maxCyclesForRun} untuk ${chapterLabel} (skor awal ${suggestion.currentScore}/100): ${suggestion.primaryIssue}.`,
        metrics: extractPostEditorialMetrics(working, {
          scoreBefore: suggestion.currentScore,
          revisionCycle: roundNum,
          maxRevisionCycles: maxCyclesForRun,
        }),
        providerUsed: 'ORCHESTRATOR',
        senderProgressPercent: Math.min(95, roundNum * 30),
        receiverNextTask: `Siklus ${roundNum}/${maxCyclesForRun}: ${suggestion.primaryIssue}`,
      });

      // 1. Divisi Editor Materi & SEO (Surgical revision on deficient sub-babs when structure >= 3)
      if (needsMateri && !signal?.aborted) {
        divisionsUsed.push('Divisi Editor Materi & SEO');
        let materiFallbackReason = '';
        let materiSlotLabel = 'FALLBACK_GUARD';
        const surgicalPlan = buildSurgicalRevisionPlan(working, initialFiveGate);
        const isSurgicalSubEdit =
          working.sub_bab.length >= 3 &&
          surgicalPlan.deficientSubBabs.length > 0 &&
          surgicalPlan.deficientSubBabs.length < working.sub_bab.length;

        tracker.updateDivision('materi_seo', {
          status: 'bekerja',
          activeChapterTitle: chapterLabel,
          activeTask: isSurgicalSubEdit
            ? `Revisi tepat sasaran Sub-Bab ${surgicalPlan.deficientSubBabs.map((d) => d.kodeSub).join(', ')} (${countPostWords(working)} kata)`
            : `Menyusun/mendalami 3–5 sub-bab & CLI (${countPostWords(working)} kata)`,
          progressPercent: 35,
        });
        const targetSubCount = Math.min(5, Math.max(3, working.sub_bab.length >= 3 ? working.sub_bab.length : 4));
        const targetSubCodes = isSurgicalSubEdit
          ? surgicalPlan.deficientSubBabs.map((d) => d.kodeSub)
          : Array.from({ length: targetSubCount }, (_, idx) => String.fromCharCode(65 + idx));
        const existingSubs = targetSubCodes.map((code) => {
          const found = working.sub_bab.find((s) => s.kode_sub === code);
          return {
            kode_sub: found?.kode_sub || code,
            judul_sub: found?.judul_sub || `${working.meta.judul_bab} — Bagian ${code}`,
            uraian_html: (found?.uraian_html || '').slice(0, 1400),
            info_tik: found?.info_tik || '',
            contoh_soal: found?.contoh_soal || { soal: '', penyelesaian: '' },
          };
        });

        try {
          const materiRes = await sharedAiKeyPool.executeWithSmartRetry<
            TargetedEditPatch & { changeSummary?: string }
          >({
            preferredProvider: 'auto',
            allowCrossProviderFailover,
            disabledSlots,
            maxAttempts: 4,
            jsonMode: true,
            maxTokens: 7800,
            systemPrompt:
              'Anda adalah Kepala Divisi Editor Materi & SEO berstandar Buku Teks Erlangga SMK TJKT. ' +
              (isSurgicalSubEdit
                ? 'Lakukan REVISI TEPAT SASARAN (surgical edit) HANYA pada sub-bab dan komponen yang lemah tanpa menulis ulang sub-bab lain yang sudah bagus. '
                : 'Tingkatkan bab ini agar mencapai skor sempurna 100/100 pada Audit SEO dan QC 5 Gerbang dengan kedalaman materi 1.500–2.500 kata. Anda bebas menyusun 3 hingga 5 sub-bab (kode A sampai C/D/E sesuai cakupan topik: konsep & standar, arsitektur/topologi, implementasi & CLI, troubleshooting/optimasi, studi kasus keamanan). ') +
              'WAJIB mengembalikan JSON valid dengan struktur: ' +
              '{ "changeSummary": string, "meta": { "judul_bab": string (30-74 karakter), "seo_description": string (100-150 karakter), "kd_pengetahuan": string, "kd_keterampilan": string, "labels": string[] (>=2 label) }, ' +
              '"pendahuluan": { "teks_pengantar": string (>=90 karakter, studi kasus industri), "pertanyaan_pemantik": string }, ' +
              `"sub_bab_updates": [${isSurgicalSubEdit ? `HANYA sub-bab berikut: "${targetSubCodes.join('", "')}"` : `${targetSubCount} atau 3-5 item kode_sub "${targetSubCodes.join('", "')}"`}: { "kode_sub": string, "judul_sub": string, "uraian_html": string (420–620 kata per sub-bab, total bab 1.500–2.500 kata; jelaskan MENGAPA mekanisme bekerja dan BAGAIMANA menerapkannya di lapangan; pecah ke beberapa <h3>, <p> pendek <= 85 kata, <ul>/<ol>, minimal satu <table> perbandingan lengkap <tr><th><td>, dan blok perintah CLI akurat dalam <pre><code>...</code></pre>), "info_tik": string (>=30 karakter), "arti_kata": [{ "istilah": string, "definisi": string }], "contoh_soal": { "soal": string (>=25 karakter), "penyelesaian": string (>=30 karakter) }, "zona_aktivitas": { "uji_pengetahuan": string[], "praktikum": string[], "eksperimen": string[] } }], ` +
              '"rangkuman": [4 hingga 6 poin ringkas padat (>=20 karakter per poin)] }.',
            userPrompt:
              `Putaran Perbaikan #${roundNum} untuk Bab Skor ${suggestion.currentScore}/100:\n` +
              `Nomor Bab: ${working.meta.nomor_bab}\nJudul: ${working.meta.judul_bab}\nMapel: ${working.meta.mapel}\n` +
              `Total Kata Saat Ini: ${countPostWords(working)} kata (target 1.500–2.500 kata)\n` +
              `Catatan Revisi Spesifik: ${(surgicalPlan.notesByDivision.materi_seo.length > 0 ? surgicalPlan.notesByDivision.materi_seo : suggestion.issues).join(' | ')}\n` +
              `${isSurgicalSubEdit ? `HANYA sub-bab yang perlu direvisi (${existingSubs.length}/${working.sub_bab.length}):` : `Sub-Bab Saat Ini (${working.sub_bab.length}):`}\n${JSON.stringify(existingSubs)}`,
            parseAndValidate: (rawText) =>
              parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
                rawText,
                'Format JSON perbaikan materi & SEO tidak valid.'
              ),
            onFailover: (trace) => {
              if (trace.outcome === 'failover') onSubFailover('materi_seo')(trace);
            },
          });

          primaryProvider = materiRes.provider;
          primarySlot = `${materiRes.engine.toUpperCase()} (${materiRes.slotId})`;
          materiSlotLabel = primarySlot;
          working = applyTargetedEditPatch(working, materiRes.data);
          working = normalizeSeoAndRubricGuards(working);
        } catch (materiErr: unknown) {
          materiFallbackReason =
            materiErr instanceof Error ? materiErr.message.slice(0, 180) : 'timeout/kuota AI';
          lastFallbackError = materiFallbackReason;
          emit({
            type: 'log',
            log: {
              id: mkLogId(++logSeq),
              runId,
              command,
              agentRole: 'materi_seo',
              provider: 'gemini',
              keySlotId: 'FALLBACK_GUARD',
              chapterId: working.id,
              chapterTitle: chapterLabel,
              status: 'failover',
              detail: `Divisi Editor Materi mengalami kendala AI (${materiFallbackReason.slice(0, 120)}), menerapkan pengamanan struktur lokal...`,
              timestampIso: new Date().toISOString(),
            },
          });
          working = normalizeSeoAndRubricGuards(working);
        }

        // Single deep-expansion follow-up if draft is still short (< 1450 words)
        if (countPostWords(working) < 1450 && !signal?.aborted) {
          try {
            const expandRes = await sharedAiKeyPool.executeWithSmartRetry<
              TargetedEditPatch & { changeSummary?: string }
            >({
              preferredProvider: 'auto',
              allowCrossProviderFailover,
              disabledSlots,
              maxAttempts: 2,
              jsonMode: true,
              maxTokens: 6500,
              systemPrompt:
                'Anda adalah Editor Ahli TJKT Penerbit Erlangga. Bab masih terlalu singkat (< 1.500 kata). ' +
                'Perdalam setiap sub-bab menjadi 450–650 kata (total bab 1.600–2.400 kata) dengan penjelasan MENGAPA, BAGAIMANA, studi kasus nyata, contoh CLI, dan pecahan paragraf <p> <= 85 kata + <h3> + <ul> + <table>. ' +
                'Kembalikan HANYA JSON: { "sub_bab_updates": [{ "kode_sub": string, "judul_sub": string, "uraian_html": string }] }.',
              userPrompt:
                `Bab: ${working.meta.judul_bab} (Saat ini ${countPostWords(working)} kata)\n` +
                `Sub-Bab untuk diperdalam:\n${JSON.stringify(
                  working.sub_bab.slice(0, 5).map((s) => ({
                    kode_sub: s.kode_sub,
                    judul_sub: s.judul_sub,
                    uraian_html: s.uraian_html.slice(0, 1000),
                  }))
                )}`,
              parseAndValidate: (rawText) =>
                parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
                  rawText,
                  'Format JSON pendalaman materi tidak valid.'
                ),
            });
            working = applyTargetedEditPatch(working, expandRes.data);
            working = normalizeSeoAndRubricGuards(working);
          } catch {
            // Keep best working text if follow-up expansion fails
          }
        }

        // Ensure structural minimums (at least 3 sub-babs, CLI, table) without capping 4–5 sub-babs
        while (working.sub_bab.length < 3) {
          const nextKode = String.fromCharCode(65 + working.sub_bab.length);
          working.sub_bab.push({
            kode_sub: nextKode,
            judul_sub: `Implementasi, Pengujian & Verifikasi ${working.meta.judul_bab} (${nextKode})`,
            uraian_html: `<h3>Prosedur Teknis &amp; Pengujian</h3><p>Pada bagian ini peserta didik menerapkan konfigurasi standar industri, menguji parameter koneksi, dan mendokumentasikan hasil verifikasi operasional di lingkungan jaringan laboratorium TJKT.</p><ul><li>Validasi topologi fisik dan pengalamatan logis sebelum konfigurasi dijalankan.</li><li>Monitoring log sistem dan performa throughput secara berkala.</li></ul>`,
            info_tik: 'Selalu lakukan pencadangan konfigurasi sebelum menerapkan perubahan parameter di perangkat produksi.',
            arti_kata: [{ istilah: 'Verifikasi', definisi: 'Proses pengujian objektif untuk memastikan konfigurasi bekerja sesuai spesifikasi.' }],
            contoh_soal: {
              soal: `Sebutkan langkah verifikasi utama setelah menerapkan konfigurasi pada Sub-Bab ${nextKode}.`,
              penyelesaian: 'Periksa status interface, tabel routing/layanan, lalu lakukan uji konektivitas end-to-end serta simpan log pengujian.',
            },
            zona_aktivitas: {
              uji_pengetahuan: [`Jelaskan indikator keberhasilan implementasi pada Sub-Bab ${nextKode}.`],
              praktikum: [`Lakukan pengujian skenario Sub-Bab ${nextKode} dan catat hasilnya di tabel pengamatan.`],
              eksperimen: [],
            },
          });
        }
        const postMateriQc = evaluateFiveGateQc(working);
        if (!postMateriQc.hasComparisonTable && working.sub_bab[0]) {
          working.sub_bab[0] = {
            ...working.sub_bab[0],
            uraian_html: `${working.sub_bab[0].uraian_html}\n<h3>Tabel Ringkasan Parameter Teknis</h3><table><thead><tr><th>Komponen</th><th>Fungsi Utama</th><th>Standar Verifikasi</th></tr></thead><tbody><tr><td>Perangkat &amp; Layanan Inti</td><td>Menjalankan fungsi utama ${working.meta.judul_bab}</td><td>Status aktif, latensi stabil, zero packet loss</td></tr><tr><td>Keamanan &amp; Dokumentasi</td><td>Menjaga keandalan akses dan audit konfigurasi</td><td>Log tercatat &amp; backup konfigurasi tersedia</td></tr></tbody></table>`,
          };
        }
        if (!postMateriQc.hasCliBlock && working.sub_bab[1]) {
          working.sub_bab[1] = {
            ...working.sub_bab[1],
            uraian_html: `${working.sub_bab[1].uraian_html}\n<h3>Contoh Perintah CLI Verifikasi Standar</h3><pre><code># Verifikasi status konfigurasi &amp; konektivitas sistem\nip address show\nss -tulnp\nping -c 4 8.8.8.8</code></pre>`,
          };
        }

        const materiWordsNow = countPostWords(working);
        tracker.recordHandoff({
          fromRole: 'materi_seo',
          toRole: 'visual_svg',
          chapterId: working.id,
          chapterTitle: chapterLabel,
          status: materiFallbackReason ? 'kendala_fallback' : 'selesai',
          summary: materiFallbackReason
            ? `Materi diamankan via struktur lokal (${materiWordsNow} kata, ${working.sub_bab.length} sub-bab) karena kendala provider; dilanjutkan ke Divisi Visual & SVG Lab.`
            : `Materi & SEO diperdalam menjadi ${materiWordsNow} kata (${working.sub_bab.length} sub-bab, CLI & tabel lengkap); diserahkan ke Divisi Visual & SVG Lab.`,
          errorReason: materiFallbackReason || undefined,
          metrics: extractPostEditorialMetrics(working, {
            scoreBefore: suggestion.currentScore,
            revisionCycle: roundNum,
            maxRevisionCycles: maxCyclesForRun,
          }),
          providerUsed: materiSlotLabel,
          receiverNextTask: 'Validasi & lengkapi diagram <svg> hero/inline',
        });
      }

      // 2. Divisi Visual & SVG Lab
      const preSvgPlan = buildScore100ActionPlan(working);
      const preSvgQc = evaluateFiveGateQc(working, { baseReport: preSvgPlan.report });
      const missingInlineSubKodes = preSvgPlan.gaps
        .filter((g) => g.fixTool === 'ai_svg_diagram' && g.targetSubKode && g.targetSubKode !== 'hero')
        .map((g) => String(g.targetSubKode).toUpperCase());
      const hasInvalidVisualAsset = preSvgPlan.report.mediaAudit.some((m) => m.statusLabel !== 'OK');
      const needsSvg =
        !preSvgQc.hasValidSvg ||
        preSvgQc.breakdown.validitasSvg < 20 ||
        missingInlineSubKodes.length > 0 ||
        hasInvalidVisualAsset;

      if (needsSvg && !signal?.aborted) {
        divisionsUsed.push('Divisi Visual & SVG Lab');
        let svgFallbackUsed = false;
        let svgSlotLabel = 'SVG_VALIDATOR';
        tracker.updateDivision('visual_svg', {
          status: 'bekerja',
          activeChapterTitle: chapterLabel,
          activeTask: `Menyusun/validasi SVG (${missingInlineSubKodes.length} inline kurang)`,
          progressPercent: 45,
        });
        // Clean/repair existing visual_assets first (captions, titles, invalid raster/SVG)
        const repairedAssets: ErlanggaVisualAsset[] = working.visual_assets.map((asset, idx) => {
          const safeTitle = String(asset.judul || '').trim() || `Diagram Konsep ${working.meta.judul_bab} #${idx + 1}`;
          const safeCaption =
            String(asset.caption || '').trim().length >= 10
              ? asset.caption.trim()
              : `Ilustrasi konsep teknis ${safeTitle} pada bab ${working.meta.judul_bab}.`;
          if (asset.type === 'SVG') {
            let code = String(asset.svg_code || '').trim();
            if (/<svg\b/i.test(code) && !/<\/svg>/i.test(code)) code = `${code}</svg>`;
            const hasSvgTag = /<svg\b[\s\S]*<\/svg>/i.test(code);
            if (!hasSvgTag) {
              code = buildInlineConceptSvgFallback(safeTitle, safeCaption, asset.target_sub_kode || 'hero', working.meta.mapel);
            }
            const clean = sanitizeTheorySvg(code).svg;
            return { ...asset, judul: safeTitle, caption: safeCaption, svg_code: scopeSvgDefsIds(clean) };
          }
          if (asset.type === 'RASTER_DRIVE' && (!asset.drive_url || !/^https?:\/\//i.test(asset.drive_url))) {
            return {
              ...asset,
              type: 'SVG',
              judul: safeTitle,
              caption: safeCaption,
              svg_code: scopeSvgDefsIds(
                sanitizeTheorySvg(
                  buildInlineConceptSvgFallback(safeTitle, safeCaption, asset.target_sub_kode || 'hero', working.meta.mapel)
                ).svg
              ),
              token_cost: 0,
            };
          }
          return { ...asset, judul: safeTitle, caption: safeCaption };
        });

        const hasValidHeroNow = repairedAssets.some(
          (v) =>
            v.placement === 'hero' &&
            v.type === 'SVG' &&
            /<svg\b[\s\S]*<\/svg>/i.test(v.svg_code || '') &&
            /\bviewBox\s*=/i.test(v.svg_code || '')
        );

        if (!hasValidHeroNow) {
          let heroSvgCode = '';
          let heroCaption = `Diagram arsitektur dan alur konsep inti ${working.meta.judul_bab}.`;
          try {
            const visualSharedBrief = formatSharedBriefForVisualLab(buildSharedBabWorkspaceBrief(working));
            const svgSmartRes = await sharedAiKeyPool.executeWithSmartRetry<{
              caption: string;
              svg: string;
            }>({
              preferredProvider: 'auto',
              allowCrossProviderFailover,
              disabledSlots,
              maxAttempts: 4,
              jsonMode: true,
              maxTokens: 4500,
              systemPrompt: `${svgSystemInstruction}\n\nKembalikan HANYA JSON valid: { "caption": string, "svgCode": string }.`,
              userPrompt: `${visualSharedBrief}\n\nBuat diagram Hero <svg viewBox="0 0 800 420"> yang benar-benar mencerminkan sub-bab, protokol, dan skenario naskah di atas.`,
              parseAndValidate: (rawText) => {
                let parsedSvg: { caption?: string; svgCode?: string } = {};
                try {
                  parsedSvg = parseStructuredJsonObject<{ caption?: string; svgCode?: string }>(
                    rawText,
                    'Format JSON SVG tidak valid.'
                  );
                } catch {
                  const m = rawText.match(/<svg[\s\S]*<\/svg>/i);
                  if (!m) throw new Error('Respons SVG tidak valid.');
                  parsedSvg = { svgCode: m[0], caption: heroCaption };
                }
                let candidate = String(parsedSvg.svgCode || '').trim();
                if (/<svg\b/i.test(candidate) && !/<\/svg>/i.test(candidate)) candidate += '</svg>';
                return {
                  caption: String(parsedSvg.caption || '').trim() || heroCaption,
                  svg: scopeSvgDefsIds(sanitizeTheorySvg(candidate).svg),
                };
              },
              onFailover: (trace) => {
                if (trace.outcome === 'failover') onSubFailover('visual_svg')(trace);
              },
            });
            heroSvgCode = svgSmartRes.data.svg;
            heroCaption = svgSmartRes.data.caption;
            svgSlotLabel = `${svgSmartRes.engine.toUpperCase()} (${svgSmartRes.slotId})`;
            if (!divisionsUsed.includes('Divisi Editor Materi & SEO')) {
              primaryProvider = svgSmartRes.provider;
              primarySlot = svgSlotLabel;
            }
          } catch {
            svgFallbackUsed = true;
            svgSlotLabel = 'SVG_FALLBACK_ENGINE';
            heroSvgCode = scopeSvgDefsIds(
              sanitizeTheorySvg(
                buildContextualNetworkSvgFallback({
                  title: working.meta.judul_bab,
                  subtitle: heroCaption,
                  mapel: working.meta.mapel,
                  kodeSub: 'HERO',
                })
              ).svg
            );
          }

          repairedAssets.unshift({
            id: `vis-hero-100-${working.id}-${Date.now()}`,
            placement: 'hero',
            target_sub_kode: 'hero',
            type: 'SVG',
            judul: `Diagram Konsep ${working.meta.judul_bab}`,
            caption: heroCaption,
            svg_code: heroSvgCode,
            token_cost: 0,
            consistency_note: 'Dihasilkan oleh Divisi Visual & SVG Lab menuju skor 100/100.',
          });
        }

        // Fill any missing inline SVG for technical sub-babs
        for (const subKode of missingInlineSubKodes) {
          const alreadyHasInline = repairedAssets.some(
            (v) =>
              v.placement === 'inline' &&
              String(v.target_sub_kode || '').toUpperCase() === subKode
          );
          if (alreadyHasInline) continue;
          const subObj = working.sub_bab.find(
            (s) => s.kode_sub.toUpperCase() === subKode
          );
          const subTitle = subObj?.judul_sub || `Sub-Bab ${subKode}`;
          const inlineCaption = `Diagram alur teknis Sub-Bab ${subKode}: ${subTitle}.`;
          let inlineSvg = '';
          try {
            const inlineRes = await sharedAiKeyPool.executeWithSmartRetry<{
              caption: string;
              svg: string;
            }>({
              preferredProvider: 'auto',
              allowCrossProviderFailover,
              disabledSlots,
              maxAttempts: 3,
              jsonMode: true,
              maxTokens: 4000,
              systemPrompt: `${svgSystemInstruction}\n\nKembalikan HANYA JSON valid: { "caption": string, "svgCode": string }.`,
              userPrompt: `Buat diagram SVG inline khusus untuk Sub-Bab ${subKode}: ${subTitle}\nBab: ${working.meta.judul_bab}\nRingkasan: ${stripHtmlToTheoryText(subObj?.uraian_html || '').slice(0, 600)}`,
              parseAndValidate: (rawText) => {
                let parsedSvg: { caption?: string; svgCode?: string } = {};
                try {
                  parsedSvg = parseStructuredJsonObject<{ caption?: string; svgCode?: string }>(
                    rawText,
                    'JSON SVG inline tidak valid.'
                  );
                } catch {
                  const m = rawText.match(/<svg[\s\S]*<\/svg>/i);
                  if (!m) throw new Error('SVG inline kosong.');
                  parsedSvg = { svgCode: m[0], caption: inlineCaption };
                }
                let cand = String(parsedSvg.svgCode || '').trim();
                if (/<svg\b/i.test(cand) && !/<\/svg>/i.test(cand)) cand += '</svg>';
                return {
                  caption: String(parsedSvg.caption || '').trim() || inlineCaption,
                  svg: scopeSvgDefsIds(sanitizeTheorySvg(cand).svg),
                };
              },
              onFailover: (trace) => {
                if (trace.outcome === 'failover') onSubFailover('visual_svg')(trace);
              },
            });
            inlineSvg = inlineRes.data.svg;
          } catch {
            inlineSvg = scopeSvgDefsIds(
              sanitizeTheorySvg(
                buildInlineConceptSvgFallback(subTitle, inlineCaption, subKode, working.meta.mapel)
              ).svg
            );
          }

          repairedAssets.push({
            id: `vis-inline-${subKode}-${Date.now()}`,
            placement: 'inline',
            target_sub_kode: subKode,
            type: 'SVG',
            judul: `Diagram ${subTitle}`,
            caption: inlineCaption,
            svg_code: inlineSvg,
            token_cost: 0,
            consistency_note: `Diagram SVG inline otomatis untuk Sub-Bab ${subKode}.`,
          });
        }

        working = {
          ...working,
          visual_assets: repairedAssets,
        };

        const postSvgMetrics = extractPostEditorialMetrics(working, {
          scoreBefore: suggestion.currentScore,
          revisionCycle: roundNum,
          maxRevisionCycles: maxCyclesForRun,
        });
        tracker.recordHandoff({
          fromRole: 'visual_svg',
          toRole: 'qa_bank_soal',
          chapterId: working.id,
          chapterTitle: chapterLabel,
          status: svgFallbackUsed ? 'kendala_fallback' : 'selesai',
          summary: svgFallbackUsed
            ? `Diagram <svg> diamankan melalui generator kontekstual lokal (${postSvgMetrics.svgCount || 0} SVG valid); diteruskan ke Divisi Bank Soal.`
            : `Visual & SVG Lab menuntaskan ${postSvgMetrics.svgCount || 0} diagram <svg> responsif valid; diteruskan ke Divisi Bank Soal.`,
          errorReason: svgFallbackUsed ? 'Provider AI SVG sedang limit/timeout, fallback kontekstual digunakan.' : undefined,
          metrics: postSvgMetrics,
          providerUsed: svgSlotLabel,
          receiverNextTask: 'Verifikasi & lengkapi 15 PG HOTS, 5 Esai, 2 Praktik',
        });
      }

      // 3. Divisi Bank Soal (Ensure >= 15 complete PG HOTS, 5 Esai, 2 Praktik)
      const preQuizPlan = buildScore100ActionPlan(working);
      const preQuizQc = evaluateFiveGateQc(working, { baseReport: preQuizPlan.report });
      const needsQuiz =
        preQuizQc.mcCount < 15 ||
        preQuizQc.breakdown.kualitasSoal < 20 ||
        (working.ulangan_akhir?.esai || []).length < 3 ||
        preQuizPlan.gaps.some((g) => g.fixTool === 'ai_bank_soal');

      if (needsQuiz && !signal?.aborted) {
        divisionsUsed.push('Divisi Bank Soal');
        let quizFallbackUsed = false;
        let quizSlotLabel = 'BANK_SOAL_GUARD';
        tracker.updateDivision('qa_bank_soal', {
          status: 'bekerja',
          activeChapterTitle: chapterLabel,
          activeTask: `Melengkapi soal HOTS (${preQuizQc.mcCount}/15 PG)`,
          progressPercent: 50,
        });
        const quizSharedBrief = formatSharedBriefForBankSoal(buildSharedBabWorkspaceBrief(working));
        const digest = quizSharedBrief.slice(0, 14000);

        let candidateUlangan = working.ulangan_akhir;
        try {
          const quizRes = await sharedAiKeyPool.executeWithSmartRetry<
            ReturnType<typeof normalizeGeneratedBankSoal>
          >({
            preferredProvider: 'auto',
            allowCrossProviderFailover,
            disabledSlots,
            maxAttempts: 4,
            jsonMode: true,
            maxTokens: 7000,
            systemPrompt:
              'Anda adalah Kepala Divisi Bank Soal SMK TJKT Simonmurd berstandar Penerbit Erlangga. ' +
              'Susun JSON valid dengan struktur WAJIB:\n' +
              '{ "ringkasan_cakupan": string, ' +
              '"pilihan_ganda": [15 soal (5 C1-C2, 6 C3-C4 merujuk CLI & diagram SVG bab, 4 C5 HOTS): { "nomor": 1..15, "pertanyaan": string (>=20 karakter), "opsi": [5 opsi string bersih tanpa awalan a./b.], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string (>=25 karakter) }], ' +
              '"esai": [5 soal: { "nomor": 1..5, "pertanyaan": string (>=15 karakter), "kunci_jawaban": string (>=20 karakter), "rubrik_penilaian": string }], ' +
              '"praktik_detail": [2 tugas proyek: { "nomor": 1..2, "judul": string, "instruksi": string (>=25 karakter), "panduan_kerja": string, "rubrik_penilaian": string }] }.',
            userPrompt: `${digest}`,
            parseAndValidate: (rawText) => {
              const parsed = parseStructuredJsonObject<Record<string, unknown>>(
                rawText,
                'Format JSON bank soal 15 PG tidak valid.'
              );
              const normalized = normalizeGeneratedBankSoal(parsed, working.meta.judul_bab);
              if (normalized.ulanganAkhir.pilihan_ganda.length < 5) {
                throw new Error(
                  `Jumlah PG baru ${normalized.ulanganAkhir.pilihan_ganda.length}/15; terlalu sedikit.`
                );
              }
              return normalized;
            },
            onFailover: (trace) => {
              if (trace.outcome === 'failover') onSubFailover('qa_bank_soal')(trace);
            },
          });

          candidateUlangan = {
            ...quizRes.data.ulanganAkhir,
            pilihan_ganda: mergeBankSoalMcqBatches(
              quizRes.data.ulanganAkhir.pilihan_ganda,
              working.ulangan_akhir?.pilihan_ganda || [],
              15
            ),
          };
          quizSlotLabel = `${quizRes.engine.toUpperCase()} (${quizRes.slotId})`;
          if (divisionsUsed.length === 1) {
            primaryProvider = quizRes.provider;
            primarySlot = quizSlotLabel;
          }

          if (candidateUlangan.pilihan_ganda.length < 15 && !signal?.aborted) {
            const needed = 15 - candidateUlangan.pilihan_ganda.length;
            try {
              const topUpRes = await sharedAiKeyPool.executeWithSmartRetry<
                ReturnType<typeof normalizeGeneratedBankSoal>
              >({
                preferredProvider: 'auto',
                allowCrossProviderFailover,
                disabledSlots,
                maxAttempts: 2,
                jsonMode: true,
                maxTokens: 4500,
                systemPrompt:
                  'Anda adalah Kepala Divisi Bank Soal SMK TJKT. Buat soal pilihan ganda HOTS tambahan (5 opsi + kunci + pembahasan) yang TIDAK duplikat dari daftar soal sebelumnya. ' +
                  'Kembalikan JSON valid: { "pilihan_ganda": [{ "nomor": 1, "pertanyaan": string, "opsi": [5 string], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string }] }.',
                userPrompt:
                  `Tambahkan tepat ${needed} soal PG baru untuk bab "${working.meta.judul_bab}" (${working.meta.mapel}).\n` +
                  `Materi ringkas:\n${digest.slice(0, 1800)}`,
                parseAndValidate: (rawText) => {
                  const parsed = parseStructuredJsonObject<Record<string, unknown>>(
                    rawText,
                    'Format JSON top-up bank soal tidak valid.'
                  );
                  return normalizeGeneratedBankSoal(parsed, working.meta.judul_bab);
                },
              });
              candidateUlangan = {
                ...candidateUlangan,
                pilihan_ganda: mergeBankSoalMcqBatches(
                  candidateUlangan.pilihan_ganda,
                  topUpRes.data.ulanganAkhir.pilihan_ganda,
                  15
                ),
              };
            } catch {
              // Deterministic completion below handles remaining shortfall cleanly
            }
          }
        } catch {
          quizFallbackUsed = true;
          quizSlotLabel = 'BANK_SOAL_FALLBACK';
        }

        const completedUlangan = ensureFifteenBankSoalQuestions(candidateUlangan, working);
        working = applyBankSoalToPost(working, completedUlangan);

        tracker.recordHandoff({
          fromRole: 'qa_bank_soal',
          toRole: 'qa_auditor',
          chapterId: working.id,
          chapterTitle: chapterLabel,
          status: quizFallbackUsed ? 'kendala_fallback' : 'selesai',
          summary: quizFallbackUsed
            ? `Bank Soal melengkapi ${working.ulangan_akhir.pilihan_ganda.length} PG + ${working.ulangan_akhir.esai.length} Esai melalui pengaman lokal; diserahkan ke AI QA Auditor.`
            : `Bank Soal menyelesaikan ${working.ulangan_akhir.pilihan_ganda.length} PG HOTS, ${working.ulangan_akhir.esai.length} Esai, dan 2 Praktik; diserahkan ke AI QA Auditor.`,
          errorReason: quizFallbackUsed ? 'Provider AI Bank Soal mengalami limit/timeout, pengaman lokal digunakan.' : undefined,
          metrics: extractPostEditorialMetrics(working, {
            scoreBefore: suggestion.currentScore,
            revisionCycle: roundNum,
            maxRevisionCycles: maxCyclesForRun,
          }),
          providerUsed: quizSlotLabel,
          receiverNextTask: 'Sidang Redaksi Audit 5 Gerbang & penetapan skor',
        });
      }

      // 4. Divisi AI QA Auditor (Final verification + score stamping + bounded revision verdict)
      divisionsUsed.push('Divisi AI QA Auditor');
      tracker.updateDivision('qa_auditor', {
        status: 'bekerja',
        activeChapterTitle: chapterLabel,
        activeTask: `Audit 5 Gerbang & evaluasi siklus ${roundNum}/${maxCyclesForRun}`,
        progressPercent: 70,
      });
      working = normalizeSeoAndRubricGuards(working);
      const finalProReport = buildProBloggerAuditReport(working);
      const finalFiveGateQc = evaluateFiveGateQc(working, {
        revisionCyclesUsed: roundNum,
        writerEngine: primaryProvider,
        writerSlotId: primarySlot,
        auditorEngine: primaryProvider,
        auditorSlotId: 'QA_AUDITOR_GATE5',
        baseReport: finalProReport,
      });

      const finalScore = Math.min(finalProReport.publicationScore, finalFiveGateQc.totalScore);
      const weakest = detectWeakestDivisionFromPost(working);
      const verdict = evaluateAuditRevisionVerdict({
        chapterTitle: chapterLabel,
        scoreBefore: suggestion.currentScore,
        scoreAfter: finalScore,
        cycle: roundNum,
        maxCycles: maxCyclesForRun,
        weakestDivision: weakest.division,
        weakestReason: weakest.reason,
        hadFallbackError: lastFallbackError || undefined,
      });

      const finalPost: ErlanggaCmsPost = {
        ...working,
        status: working.blogger_post_id ? 'needs_sync' : working.status,
        updated_at: new Date().toISOString(),
        last_audit_score: finalScore,
        last_audit_report: {
          ...finalProReport,
          auditedAt: new Date().toISOString(),
          fiveGateQc: finalFiveGateQc,
          overallSummary:
            finalScore >= 100
              ? `Terverifikasi 100/100 lintas Audit Pro Blogger & 5 Gerbang Erlangga oleh ${divisionsUsed.join(', ')}.`
              : verdict.status === 'perlu_tinjauan'
              ? `Perlu Tinjauan Lanjutan (skor ${finalScore}/100 setelah ${roundNum}/${maxCyclesForRun} siklus revisi otomatis): ${weakest.reason}`
              : `Skor meningkat ke ${finalScore}/100 setelah ditangani ${divisionsUsed.join(', ')}.`,
        },
        catatan_audit_ai: [
          ...finalProReport.groupedIssues.visualsAndMedia,
          ...finalProReport.groupedIssues.contentAndSeo,
          ...finalProReport.groupedIssues.curriculumAndQuiz,
        ].slice(0, 20),
      };

      tracker.recordHandoff({
        fromRole: 'qa_auditor',
        toRole: verdict.toRole,
        chapterId: finalPost.id,
        chapterTitle: chapterLabel,
        status: verdict.status,
        summary: verdict.summary,
        errorReason: verdict.errorReason,
        metrics: extractPostEditorialMetrics(finalPost, {
          scoreBefore: suggestion.currentScore,
          scoreAfter: finalScore,
          revisionCycle: roundNum,
          maxRevisionCycles: maxCyclesForRun,
        }),
        providerUsed: primarySlot,
        receiverNextTask: verdict.shouldContinueRevision
          ? `Revisi siklus ${roundNum + 1}/${maxCyclesForRun}: ${weakest.reason}`
          : undefined,
      });

      return {
        post: finalPost,
        primaryProvider,
        primarySlot,
        divisionsUsed,
        verdictStatus: verdict.status,
        needsManualReview: verdict.status === 'perlu_tinjauan',
        reviewReason: verdict.errorReason,
      };
    };

    const initialScan = scanChaptersBelow100(getAllWorkingPosts(), 1);
    emit({ type: 'below100_scan', scan: initialScan });

    if (resolvedScanMode === 'audit_below_100') {
      emit({
        type: 'plan',
        runId,
        summary: `Pemindaian Skor < 100 selesai: ${initialScan.below100Count} bab perlu peningkatan (${initialScan.perfectCount}/${initialScan.totalChapters} sudah 100/100).`,
        stepsCount: initialScan.below100Count,
        plannerKeySlot: 'BELOW100_AUDITOR',
      });

      // Persist official live score onto any unaudited or out-of-sync chapters
      for (const s of initialScan.suggestions) {
        const current = workingMap.get(s.chapterId);
        let displayProScore = s.proScore;
        let displayFiveGateScore = s.fiveGateScore;
        let displayTotalScore = s.currentScore;
        auditedInRunIds.add(s.chapterId);
        if (current) {
          const freshPro = buildProBloggerAuditReport(current);
          const freshFiveGate = evaluateFiveGateQc(current, { baseReport: freshPro });
          const officialScore = Math.min(freshPro.publicationScore, freshFiveGate.totalScore);
          displayProScore = freshPro.publicationScore;
          displayFiveGateScore = freshFiveGate.totalScore;
          displayTotalScore = officialScore;

          if (
            s.unaudited ||
            current.last_audit_score !== officialScore ||
            !current.last_audit_report?.fiveGateQc ||
            !current.last_audit_report?.auditedAt
          ) {
            const stamped: ErlanggaCmsPost = {
              ...current,
              last_audit_score: officialScore,
              last_audit_report: {
                ...freshPro,
                auditedAt: new Date().toISOString(),
                fiveGateQc: freshFiveGate,
              },
            };
            workingMap.set(stamped.id, stamped);
            updatedIds.add(stamped.id);
            emit({
              type: 'post_updated',
              post: stamped,
              sourceModel: 'below100-auditor',
            });
          }
        }
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: s.recommendedDivision,
            provider: 'gemini',
            keySlotId: 'SARAN_PRIORITAS',
            chapterId: s.chapterId,
            chapterTitle: `${s.bookOrClassLabel ? `${s.bookOrClassLabel} · ` : ''}${s.nomorBab} · ${s.judulBab}`,
            status: 'skipped',
            detail: `#${s.priorityRank} Skor ${displayTotalScore}/100 (Sudah Diaudit · Pro ${displayProScore} · 5-Gate ${displayFiveGateScore}) -> Saran: ${s.recommendedDivisionLabel} (${s.primaryIssue})`,
            timestampIso: new Date().toISOString(),
          },
        });
      }

      emitWorkforceSnapshot();
      const postAuditScan = scanChaptersBelow100(getAllWorkingPosts(), 1, {
        auditedInSessionIds: auditedInRunIds,
      });
      emit({ type: 'below100_scan', scan: postAuditScan });
      const auditSummary =
        postAuditScan.below100Count === 0
          ? `Seluruh ${postAuditScan.totalChapters} bab tersimpan sudah mencapai skor sempurna 100/100.`
          : `Pemindaian selesai: ${postAuditScan.below100Count} bab berskor < 100/100 (Sudah Diaudit: ${postAuditScan.auditedBelow100Count}, Belum Diaudit: ${postAuditScan.unauditedCount}, Tuntas 100/100: ${postAuditScan.perfectCount}).`;
      tracker.updateDivision('qa_auditor', {
        status: 'selesai',
        progressPercent: 100,
        completedCount: postAuditScan.totalChapters,
        lastSummary: auditSummary,
      });
      tracker.finalizeRun(auditSummary, postAuditScan.below100Count > 0);
      emit({
        type: 'done',
        runId,
        updatedCount: updatedIds.size,
        summary: auditSummary,
      });
      return;
    }

    // Continuous multi-round auto-fix loop ('auto_loop_100' or 'apply_suggestion')
    // Disciplined revision cap: max 2 cycles for single-item suggestion, max 3 cycles for mass loop
    const maxRounds =
      resolvedScanMode === 'apply_suggestion' ? 2 : MAX_EDITORIAL_REVISION_CYCLES;
    const reviewNeededIds = new Set<string>();
    let totalProcessedInRun = 0;

    emit({
      type: 'plan',
      runId,
      summary:
        resolvedScanMode === 'apply_suggestion'
          ? `Menerapkan saran pekerjaan prioritas untuk ${targetIdSet.size || initialScan.below100Count} bab (batas revisi otomatis maks ${maxRounds} siklus).`
          : `Loop Berkelanjutan Skor < 100: memindai ${initialScan.below100Count} bab (batas revisi otomatis terukur maks ${maxRounds} siklus per item).`,
      stepsCount: Math.max(1, initialScan.below100Count),
      plannerKeySlot: 'LOOP_100_ORCHESTRATOR',
    });

    for (let round = 1; round <= maxRounds; round++) {
      if (signal?.aborted) break;

      const roundScan = scanChaptersBelow100(getAllWorkingPosts(), round, {
        repairedInSessionIds: repairedInRunIds,
        auditedInSessionIds: auditedInRunIds,
      });
      emit({ type: 'below100_scan', scan: roundScan });

      const roundTargets = (
        resolvedScanMode === 'apply_suggestion' && targetIdSet.size > 0
          ? roundScan.suggestions.filter((s) => targetIdSet.has(s.chapterId))
          : roundScan.suggestions
      ).filter((s) => !reviewNeededIds.has(s.chapterId));

      if (roundTargets.length === 0) {
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: 'orchestrator',
            provider: 'gemini',
            keySlotId: `PUTARAN_${round}`,
            status: 'success',
            detail: `Putaran #${round}: Tidak ada lagi item berskor < 100/100. Seluruh target telah mencapai 100/100.`,
            timestampIso: new Date().toISOString(),
          },
        });
        break;
      }

      emit({
        type: 'log',
        log: {
          id: mkLogId(++logSeq),
          runId,
          command,
          agentRole: 'orchestrator',
          provider: 'gemini',
          keySlotId: `PUTARAN_${round}`,
          status: 'running',
          detail: `Memulai Putaran #${round}/${maxRounds}: ${roundTargets.length} bab berskor < 100/100 akan diperbaiki berurutan (Smart Failover 4x + jeda aman 2,5d).`,
          timestampIso: new Date().toISOString(),
        },
      });

      let roundImprovedCount = 0;
      retryQueue.length = 0;
      emit({ type: 'retry_queue', retryQueue: [] });

      for (let i = 0; i < roundTargets.length; i++) {
        if (signal?.aborted) break;
        const suggestion = roundTargets[i];
        const currentPost = workingMap.get(suggestion.chapterId);
        if (!currentPost) continue;

        const beforeScore = suggestion.currentScore;
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: suggestion.recommendedDivision,
            provider: 'gemini',
            keySlotId: 'ROTATING...',
            chapterId: currentPost.id,
            chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
            status: 'running',
            detail: `[Putaran ${round} · ${i + 1}/${roundTargets.length}] Skor awal ${beforeScore}/100 -> Mendelegasikan ke ${suggestion.recommendedDivisionLabel} (${suggestion.primaryIssue})...`,
            timestampIso: new Date().toISOString(),
          },
        });

        try {
          const result = await upgradeChapterTo100(currentPost, suggestion, round, maxRounds);
          workingMap.set(result.post.id, result.post);
          updatedIds.add(result.post.id);
          repairedInRunIds.add(result.post.id);
          auditedInRunIds.add(result.post.id);
          totalProcessedInRun += 1;
          const afterScore = result.post.last_audit_score ?? 0;
          if (afterScore > beforeScore || afterScore >= 100) {
            roundImprovedCount += 1;
          }
          if (result.needsManualReview) {
            reviewNeededIds.add(result.post.id);
          }

          emitWorkforceSnapshot();
          emit({
            type: 'post_updated',
            post: result.post,
            sourceModel: `${result.primaryProvider}:${result.primarySlot}`,
          });
          emit({
            type: 'below100_scan',
            scan: scanChaptersBelow100(getAllWorkingPosts(), round, {
              repairedInSessionIds: repairedInRunIds,
              auditedInSessionIds: auditedInRunIds,
            }),
          });
          emit({
            type: 'log',
            log: {
              id: mkLogId(++logSeq),
              runId,
              command,
              agentRole: suggestion.recommendedDivision,
              provider: result.primaryProvider,
              keySlotId: result.primarySlot,
              chapterId: result.post.id,
              chapterTitle: `${result.post.meta.nomor_bab} · ${result.post.meta.judul_bab}`,
              status: afterScore >= 100 ? 'success' : 'failover',
              detail: result.needsManualReview
                ? `[Siklus ${round}/${maxRounds}] Perlu Tinjauan Lanjutan di skor ${afterScore}/100: ${result.reviewReason || 'batas revisi otomatis tercapai'}.`
                : `[Siklus ${round}/${maxRounds}] Skor ${beforeScore}/100 → ${afterScore}/100 via ${result.divisionsUsed.join(' + ')} & tersimpan ke Firestore.`,
              timestampIso: new Date().toISOString(),
            },
          });

          if (afterScore < 100) {
            retryQueue.push({
              chapterId: result.post.id,
              nomorBab: result.post.meta.nomor_bab,
              title: result.post.meta.judul_bab,
              action: suggestion.recommendedAction,
              attempts: round * 4,
              lastError: result.needsManualReview
                ? `Perlu Tinjauan Lanjutan (skor ${afterScore}/100 setelah batas ${maxRounds} siklus): ${result.reviewReason || ''}`.slice(0, 220)
                : `Skor ${afterScore}/100 masih perlu putaran lanjutan.`,
              queuedAtIso: new Date().toISOString(),
            });
            emit({ type: 'retry_queue', retryQueue: [...retryQueue] });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Gagal memperbaiki bab menuju 100/100.';
          emitWorkforceSnapshot();
          retryQueue.push({
            chapterId: currentPost.id,
            nomorBab: currentPost.meta.nomor_bab,
            title: currentPost.meta.judul_bab,
            action: suggestion.recommendedAction,
            attempts: round * 4,
            lastError: msg.slice(0, 220),
            queuedAtIso: new Date().toISOString(),
          });
          emit({ type: 'retry_queue', retryQueue: [...retryQueue] });
          emit({
            type: 'log',
            log: {
              id: mkLogId(++logSeq),
              runId,
              command,
              agentRole: suggestion.recommendedDivision,
              provider: 'gemini',
              keySlotId: 'RETRY_QUEUE',
              chapterId: currentPost.id,
              chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
              status: 'failover',
              detail: `[Putaran ${round}] Gagal sementara (${msg.slice(0, 140)}) -> Masuk Antrean Ulang & lanjut ke bab berikutnya.`,
              timestampIso: new Date().toISOString(),
            },
          });
        }

        if (i < roundTargets.length - 1 && !signal?.aborted) {
          await sleepWithAbort(INTER_CHAPTER_COOLDOWN_MS, signal);
        }
      }

      const afterRoundScan = scanChaptersBelow100(getAllWorkingPosts(), round, {
        repairedInSessionIds: repairedInRunIds,
        auditedInSessionIds: auditedInRunIds,
      });
      emit({ type: 'below100_scan', scan: afterRoundScan });

      const remainingTargets =
        resolvedScanMode === 'apply_suggestion' && targetIdSet.size > 0
          ? afterRoundScan.suggestions.filter((s) => targetIdSet.has(s.chapterId))
          : afterRoundScan.suggestions;

      if (remainingTargets.length === 0) {
        break;
      }

      if (round < maxRounds && !signal?.aborted) {
        if (roundImprovedCount === 0 && retryQueue.length === remainingTargets.length) {
          emit({
            type: 'log',
            log: {
              id: mkLogId(++logSeq),
              runId,
              command,
              agentRole: 'orchestrator',
              provider: 'system',
              keySlotId: `PUTARAN_${round}`,
              status: 'failover',
              detail: `Putaran #${round} belum menambah skor karena seluruh slot mungkin sedang cooldown. Jeda aman 3,5 detik sebelum mencoba Putaran #${round + 1}...`,
              timestampIso: new Date().toISOString(),
            },
          });
        }
        await sleepWithAbort(RECOVERY_PASS_COOLDOWN_MS, signal);
      }
    }

    const finalScan = scanChaptersBelow100(getAllWorkingPosts(), maxRounds, {
      repairedInSessionIds: repairedInRunIds,
      auditedInSessionIds: auditedInRunIds,
    });
    emit({ type: 'below100_scan', scan: finalScan });
    emitWorkforceSnapshot();
    const abortedNote = signal?.aborted
      ? ' (dihentikan pengguna, seluruh bab yang selesai sudah tersimpan ke Firestore)'
      : '';
    const reviewNote =
      reviewNeededIds.size > 0
        ? ` · ${reviewNeededIds.size} bab ditandai Perlu Tinjauan Lanjutan (batas ${maxRounds} siklus revisi tercapai)`
        : '';
    const finalSummary =
      finalScan.below100Count === 0
        ? `Tuntas 100/100! Seluruh ${finalScan.totalChapters} bab kini berstatus sempurna 100/100 (${updatedIds.size} bab diperbarui dalam ${totalProcessedInRun} proses) & tersimpan ke Firestore.${abortedNote}`
        : `Loop Skor < 100 selesai: ${updatedIds.size} bab diperbarui (${finalScan.perfectCount}/${finalScan.totalChapters} kini 100/100 · tersisa ${finalScan.below100Count} bab < 100${reviewNote}).${abortedNote}`;
    tracker.finalizeRun(finalSummary, finalScan.below100Count > 0 || reviewNeededIds.size > 0);
    emit({
      type: 'done',
      runId,
      updatedCount: updatedIds.size,
      failedCount: retryQueue.length,
      retryQueue: [...retryQueue],
      summary: finalSummary,
    });
    return;
  }

  const wantsLegacyRemaster =
    legacyPosts.length > 0 &&
    /\b(modernisasi|remaster|postingan\s+lama|blogger\s+lama|standar\s+buku\s+pro|legacy|update\s+blogger|postingan\s+baru|edisi\s+baru|arsip\s+lama|olah\s+arsip)\b/i.test(
      command
    );

  const resolvedLegacyOutputMode: LegacyEditionOutputMode =
    legacyOutputMode ||
    (/\b(postingan\s+baru|edisi\s+baru|arsip\s+lama|tanpa\s+mengubah|tetap\s+utuh|jangan\s+ubah|buat\s+baru)\b/i.test(
      command
    )
      ? 'new_post_from_archive'
      : 'update_legacy_post');

  // Deterministic Fase F batch route handles bulk 45-chapter & specific Book X / Bab Y commands cleanly without token cap
  const directFaseFPlan = wantsLegacyRemaster
    ? null
    : buildFaseFCatalogPlan(
        autoPilot && !/\b(buku|bab|fase\s*f|kelas\s*x|audit|svg|soal)\b/i.test(command)
          ? `Mode Pabrik Konten Auto-Pilot: lengkapi semua bab Fase F yang belum dibuat. ${command}`
          : command,
        posts
      );

  if (wantsLegacyRemaster) {
    const selectedLegacy = legacyPosts.slice(0, 12);
    tasks = selectedLegacy.map((src) => ({
      chapterId:
        resolvedLegacyOutputMode === 'new_post_from_archive'
          ? buildNewPostIdFromLegacy(src.title, src.bloggerPostId)
          : `blogger-${src.bloggerPostId}`,
      agentRole: 'legacy_remaster',
      action: 'remaster_legacy',
      providerPreference: 'auto',
      instruction: command,
      legacySource: src,
    }));
    planSummary =
      resolvedLegacyOutputMode === 'new_post_from_archive'
        ? `Rencana Produksi ${tasks.length} Postingan Edisi Baru dari Arsip Lama Blogger (standar Buku Teks Erlangga TJKT · postingan lama di Blogger tetap utuh tidak diubah/dihapus).`
        : `Rencana Modernisasi Standar Buku Pro untuk ${tasks.length} postingan lama Blogger (mempertahankan URL, label & tanggal asli).`;
    plannerSlot =
      resolvedLegacyOutputMode === 'new_post_from_archive'
        ? 'NEW_EDITION_FROM_ARCHIVE_ENGINE'
        : 'LEGACY_REMASTER_ENGINE';
  } else if (directFaseFPlan) {
    tasks = directFaseFPlan.tasks;
    planSummary = directFaseFPlan.summary;
    plannerSlot = autoPilot ? 'FASE_F_AUTOPILOT_ENGINE' : 'FASE_F_CATALOG_ENGINE';
  } else {
    try {
      const planRes = await invokeProviderPrompt({
        preferredProvider: 'auto',
        allowCrossProviderFailover,
        disabledSlots,
        jsonMode: true,
        maxTokens: 3000,
        systemPrompt:
          'Anda adalah Kepala Agen AI CMS (Master Orchestrator) untuk platform kurikulum SMK TJKT & KKA Simonmurd. ' +
          `Anda memiliki akses penuh ke bab studio SAAT INI maupun ${TJKT_FASE_F_CATALOG.length} bab Katalog Buku Kurikulum (Buku 1–6 Fase F + KKA TKJ, Buku 7 Dasar-Dasar TJKT Fase E Kelas X 7 Bab, serta Buku 8 KKA Fase F Versi Umum SMA/MA/SMK/MAK 6 Bab). ` +
          'Pecah instruksi admin menjadi sub-tugas terstruktur untuk Sub-Agen Spesialis:\n' +
          '- "qa_bank_soal" (action: "audit" | "bank_soal")\n' +
          '- "visual_svg" (action: "fix_svg")\n' +
          '- "materi_seo" (action: "optimize_materi_seo" | "targeted_edit")\n' +
          '- "fase_f_generator" (action: "generate_fase_f_chapter", gunakan catalogId dari daftar belum_dibuat jika diminta membuat bab baru Buku 1–8 termasuk Buku KKA TKJ, Buku 7 Dasar-Dasar TJKT Fase E, dan Buku 8 KKA Fase F Umum).\n' +
          'Balas HANYA JSON valid: { "summary": string, "tasks": [{ "chapterId": string, "catalogId"?: string, "agentRole": string, "action": string, "providerPreference": "auto"|"gemini"|"openai"|"claude", "instruction": string }] }.',
        userPrompt:
          `Perintah Admin:\n"${command}"\n\n` +
          `Ringkasan ${TJKT_FASE_F_BOOKS.length} Buku Katalog Kurikulum:\n${JSON.stringify(faseFSnapshot.books)}\n\n` +
          `Bab Katalog Belum Dibuat (${missingFaseFSummary.length}):\n${JSON.stringify(missingFaseFSummary.slice(0, 75))}\n\n` +
          `Katalog Bab Studio Aktif (${posts.length}):\n${JSON.stringify(catalogSummary)}`,
        onFailover: (trace) => {
          emit({
            type: 'log',
            log: {
              id: mkLogId(++logSeq),
              runId,
              command,
              agentRole: 'orchestrator',
              provider: trace.provider,
              keySlotId: trace.slotId,
              status: 'failover',
              detail: trace.message,
              timestampIso: new Date().toISOString(),
            },
          });
        },
      });

      plannerSlot = `${planRes.provider.toUpperCase()}:${planRes.slotId}`;
      const parsedPlan = parseStructuredJsonObject<{
        summary?: string;
        tasks?: Array<Partial<OrchestratorTask>>;
      }>(planRes.text, 'Rencana orchestrator tidak valid.');

      const validPostIds = new Set(posts.map((p) => p.id));
      const validCatalogIds = new Set(TJKT_FASE_F_CATALOG.map((c) => c.id));
      const parsedTasks: OrchestratorTask[] = Array.isArray(parsedPlan.tasks)
        ? parsedPlan.tasks
            .filter(
              (t) =>
                (typeof t.chapterId === 'string' && validPostIds.has(t.chapterId)) ||
                (typeof t.catalogId === 'string' && validCatalogIds.has(t.catalogId)) ||
                (typeof t.chapterId === 'string' && validCatalogIds.has(t.chapterId))
            )
            .slice(0, 45)
            .map((t) => {
              const catalogId =
                (typeof t.catalogId === 'string' && validCatalogIds.has(t.catalogId)
                  ? t.catalogId
                  : undefined) ||
                (typeof t.chapterId === 'string' && validCatalogIds.has(t.chapterId)
                  ? t.chapterId
                  : undefined);
              const isFaseFGen = t.action === 'generate_fase_f_chapter' && Boolean(catalogId);
              return {
                chapterId: String(t.chapterId || catalogId || ''),
                ...(catalogId ? { catalogId } : {}),
                agentRole: isFaseFGen
                  ? 'fase_f_generator'
                  : t.agentRole === 'visual_svg' || t.agentRole === 'qa_bank_soal'
                  ? t.agentRole
                  : 'materi_seo',
                action: isFaseFGen
                  ? 'generate_fase_f_chapter'
                  : t.action === 'audit' ||
                    t.action === 'fix_svg' ||
                    t.action === 'bank_soal' ||
                    t.action === 'optimize_materi_seo'
                  ? t.action
                  : 'targeted_edit',
                providerPreference:
                  t.providerPreference === 'gemini' ||
                  t.providerPreference === 'openai' ||
                  t.providerPreference === 'claude'
                    ? t.providerPreference
                    : 'auto',
                instruction: String(t.instruction || command).slice(0, 600),
              };
            })
        : [];

      if (parsedTasks.length > 0) {
        tasks = parsedTasks;
        planSummary = String(
          parsedPlan.summary || `Rencana delegasi ${tasks.length} sub-tugas siap dijalankan.`
        );
      } else {
        const fb = buildDeterministicFallbackPlan(command, posts, activePostId);
        tasks = fb.tasks;
        planSummary = fb.summary;
      }
    } catch {
      const fb = buildDeterministicFallbackPlan(command, posts, activePostId);
      tasks = fb.tasks;
      planSummary = `${fb.summary} (Mode perencana deterministik aktif)`;
    }
  }

  emit({
    type: 'plan',
    runId,
    summary: planSummary,
    stepsCount: tasks.length,
    plannerKeySlot: plannerSlot,
  });

  emit({
    type: 'log',
    log: {
      id: mkLogId(++logSeq),
      runId,
      command,
      agentRole: 'orchestrator',
      provider: plannerSlot.startsWith('OPENAI')
        ? 'openai'
        : plannerSlot.startsWith('CLAUDE')
        ? 'claude'
        : 'gemini',
      keySlotId: plannerSlot,
      status: 'success',
      detail: `${planSummary} (${tasks.length} sub-tugas siap dieksekusi dengan Auto-Retry 4x lintas provider).`,
      timestampIso: new Date().toISOString(),
    },
  });

  const workingMap = new Map<string, ErlanggaCmsPost>(posts.map((p) => [p.id, p]));
  const catalogById = new Map<string, FaseFCatalogChapter>(
    TJKT_FASE_F_CATALOG.map((item) => [item.id, item])
  );
  const legacyById = new Map<string, FiveGateLegacySource>(
    legacyPosts.flatMap((src) => [
      [`blogger-${src.bloggerPostId}`, src] as const,
      [buildNewPostIdFromLegacy(src.title, src.bloggerPostId), src] as const,
    ])
  );
  const updatedIds = new Set<string>();
  const retryQueue: OrchestratorRetryItem[] = [];

  const executeSingleTask = async (
    task: OrchestratorTask,
    index: number,
    totalCount: number,
    isRecoveryPass = false
  ): Promise<boolean> => {
    if (signal?.aborted) return false;

    if (task.action === 'remaster_legacy' && task.legacySource) {
      const src = task.legacySource;
      const isNewFromArchive = resolvedLegacyOutputMode === 'new_post_from_archive';
      const postId = isNewFromArchive
        ? buildNewPostIdFromLegacy(src.title, src.bloggerPostId)
        : `blogger-${src.bloggerPostId}`;
      const labelTitle = isNewFromArchive
        ? `[Edisi Baru dari Arsip] ${src.title}`
        : `[Legacy Blogger] ${src.title}`;

      tracker.recordHandoff({
        fromRole: 'orchestrator',
        toRole: 'materi_seo',
        chapterId: postId,
        chapterTitle: labelTitle,
        status: 'selesai',
        summary: isNewFromArchive
          ? `Memetakan topik arsip lama "${src.title}" ke standar Buku Teks Erlangga TJKT sebagai POSTINGAN BARU (arsip lama Blogger tetap utuh).`
          : `Menugaskan modernisasi Standar Buku Pro untuk "${src.title}" (${index + 1}/${totalCount}).`,
        metrics: { scoreBefore: 0 },
        providerUsed: 'ORCHESTRATOR',
        receiverNextTask: `Susun 3–5 sub-bab (1.500–2.500 kata), CLI & tabel dari referensi arsip`,
      });

      emit({
        type: 'log',
        log: {
          id: mkLogId(++logSeq),
          runId,
          command,
          agentRole: 'legacy_remaster',
          provider: 'gemini',
          keySlotId: 'FIVE_GATE_PIPELINE',
          chapterId: postId,
          chapterTitle: labelTitle,
          status: 'running',
          detail: isNewFromArchive
            ? `${labelTitle} ${isRecoveryPass ? '[Putaran Pemulihan] ' : ''}Memproduksi EDISI BARU standar Buku Teks Erlangga (${index + 1}/${totalCount}) — postingan lama di Blogger tetap utuh...`
            : `${labelTitle} ${isRecoveryPass ? '[Putaran Pemulihan] ' : ''}Memulai modernisasi 5 Gerbang Standar Buku Pro (${index + 1}/${totalCount}) tanpa mengubah URL & label asli...`,
          timestampIso: new Date().toISOString(),
        },
      });

      try {
        const remasterRes = await runFiveGateErlanggaPipeline({
          id: postId,
          bookTitle: isNewFromArchive ? 'Edisi Baru dari Arsip Simonmurd' : 'Artikel Pro Simonmurd',
          nomorBab: isNewFromArchive ? 'Edisi Baru' : 'Artikel Pro',
          title: src.title,
          mapel: src.labels[0] || 'TJKT / Kurikulum Merdeka',
          labels: src.labels,
          legacySource: src,
          outputMode: resolvedLegacyOutputMode,
          includeHeroSvg: true,
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          svgSystemInstruction,
          scopeSvgDefsIds,
          onHandoff: (hEvt) => {
            tracker.recordHandoff({
              fromRole: hEvt.fromRole,
              toRole: hEvt.toRole,
              chapterId: hEvt.post.id,
              chapterTitle: labelTitle,
              status: hEvt.status,
              summary: hEvt.summary,
              errorReason: hEvt.errorReason,
              metrics: extractPostEditorialMetrics(hEvt.post, {
                scoreBefore: hEvt.scoreBefore,
                scoreAfter: hEvt.scoreAfter,
                revisionCycle: hEvt.revisionCycle,
                maxRevisionCycles: hEvt.maxRevisionCycles,
              }),
              providerUsed: hEvt.providerUsed,
              receiverNextTask: hEvt.receiverNextTask,
            });
          },
          onLog: (evt) => {
            if (evt.status === 'failover' || evt.status === 'success' || evt.stage === 'qa_auditor') {
              emit({
                type: 'log',
                log: {
                  id: mkLogId(++logSeq),
                  runId,
                  command,
                  agentRole: evt.stage,
                  provider: evt.provider,
                  keySlotId: evt.slotId,
                  chapterId: postId,
                  chapterTitle: labelTitle,
                  status: evt.status,
                  detail: evt.message,
                  timestampIso: new Date().toISOString(),
                },
              });
            }
          },
        });

        workingMap.set(remasterRes.post.id, remasterRes.post);
        updatedIds.add(remasterRes.post.id);
        emitWorkforceSnapshot();

        emit({
          type: 'post_updated',
          post: remasterRes.post,
          sourceModel: `${remasterRes.primaryEngine}:${remasterRes.primarySlotId}`,
        });

        const oldScore = remasterRes.legacySnapshot?.originalScore ?? '-';
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: 'legacy_remaster',
            provider: mapEngineBadgeToProvider(remasterRes.primaryEngine),
            keySlotId: `${remasterRes.primaryEngine.toUpperCase()} (${remasterRes.primarySlotId})`,
            chapterId: remasterRes.post.id,
            chapterTitle: labelTitle,
            status: 'success',
            detail: isNewFromArchive
              ? `${labelTitle} Selesai diproduksi sebagai DRAF POSTINGAN BARU (Skor arsip ${oldScore} → Edisi Baru ${remasterRes.fiveGateQc.totalScore}/100). Arsip lama tetap utuh; klik Publish untuk menerbitkan sebagai post baru di Blogger.`
              : `${labelTitle} Selesai dimodernisasi (Skor ${oldScore} → ${remasterRes.fiveGateQc.totalScore}/100 · ${remasterRes.fiveGateQc.editorialStatus === 'LOLOS_TERBIT' ? 'Lolos Terbit' : 'Revisi Redaksi'}). Siap di-Update ke Blogger.`,
            timestampIso: new Date().toISOString(),
          },
        });
        return true;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Gagal memproses arsip postingan lama.';
        emitWorkforceSnapshot();
        if (!isRecoveryPass) {
          retryQueue.push({
            chapterId: postId,
            nomorBab: isNewFromArchive ? 'Edisi Baru' : 'Artikel Pro',
            title: src.title,
            action: 'remaster_legacy',
            attempts: 4,
            lastError: errMsg.slice(0, 220),
            queuedAtIso: new Date().toISOString(),
          });
          emit({ type: 'retry_queue', retryQueue: [...retryQueue] });
        }
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: 'legacy_remaster',
            provider: 'gemini',
            keySlotId: 'RETRY_QUEUE',
            chapterId: postId,
            chapterTitle: labelTitle,
            status: isRecoveryPass ? 'error' : 'failover',
            detail: `${labelTitle} gagal (${errMsg.slice(0, 140)}).`,
            timestampIso: new Date().toISOString(),
          },
        });
        return false;
      }
    }

    if (task.action === 'generate_fase_f_chapter') {
      const catItem = catalogById.get(task.catalogId || task.chapterId);
      if (!catItem) return false;
      const chapterLabel = `[Buku ${catItem.bookNumber} - ${catItem.nomorBab}]`;

      emit({
        type: 'log',
        log: {
          id: mkLogId(++logSeq),
          runId,
          command,
          agentRole: 'fase_f_generator',
          provider: task.providerPreference === 'auto' ? 'gemini' : task.providerPreference,
          keySlotId: 'FIVE_GATE_PIPELINE',
          chapterId: catItem.id,
          chapterTitle: `${chapterLabel} ${catItem.title}`,
          status: 'running',
          detail: `${chapterLabel} ${isRecoveryPass ? '[Putaran Pemulihan] ' : ''}Memulai Alur 5 Gerbang Erlangga (${index + 1}/${totalCount}): Materi 1.500–2.500 kata (3–5 sub-bab) + Diagram <svg> + 15 Soal HOTS + Sidang Redaksi...`,
          timestampIso: new Date().toISOString(),
        },
      });

      try {
        const genRes = await generateCompleteFaseFChapter({
          id: catItem.id,
          bookNumber: catItem.bookNumber,
          bookTitle: catItem.bookTitle,
          nomorBab: catItem.nomorBab,
          title: catItem.title,
          focus: catItem.focus,
          mapel: catItem.mapel,
          diagramHint: catItem.diagramHint,
          subBabOutline: [...catItem.subBabOutline],
          labels: catItem.labels,
          includeHeroSvg: true,
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          svgSystemInstruction,
          scopeSvgDefsIds,
          catalogItem: catItem,
          onLog: (evt) => {
            if (evt.status === 'failover' || evt.status === 'success' || evt.stage === 'qa_auditor') {
              emit({
                type: 'log',
                log: {
                  id: mkLogId(++logSeq),
                  runId,
                  command,
                  agentRole: evt.stage,
                  provider: evt.provider,
                  keySlotId: evt.slotId,
                  chapterId: catItem.id,
                  chapterTitle: `${chapterLabel} ${catItem.title}`,
                  status: evt.status,
                  detail: evt.message,
                  timestampIso: new Date().toISOString(),
                },
              });
            }
          },
        });

        workingMap.set(genRes.post.id, genRes.post);
        updatedIds.add(genRes.post.id);
        emitWorkforceSnapshot();

        emit({
          type: 'post_updated',
          post: genRes.post,
          sourceModel: `${genRes.primaryEngine}:${genRes.primarySlotId}`,
        });

        const qcStatus =
          genRes.fiveGateQc.editorialStatus === 'LOLOS_TERBIT' ? 'Lolos Terbit' : 'Revisi Redaksi';
        const faseFScore = genRes.fiveGateQc.totalScore;
        tracker.recordHandoff({
          fromRole: 'materi_seo',
          toRole: 'visual_svg',
          chapterId: genRes.post.id,
          chapterTitle: `${chapterLabel} ${genRes.post.meta.judul_bab}`,
          status: 'selesai',
          summary: `Menyusun ${genRes.fiveGateQc.wordCount} kata (${genRes.post.sub_bab.length} sub-bab) untuk ${chapterLabel}; diserahkan ke Visual & SVG Lab.`,
          metrics: extractPostEditorialMetrics(genRes.post, { scoreAfter: faseFScore }),
          providerUsed: `${genRes.primaryEngine.toUpperCase()} (${genRes.primarySlotId})`,
        });
        tracker.recordHandoff({
          fromRole: 'qa_auditor',
          toRole: faseFScore >= 95 ? 'orchestrator' : 'materi_seo',
          chapterId: genRes.post.id,
          chapterTitle: `${chapterLabel} ${genRes.post.meta.judul_bab}`,
          status: faseFScore >= 95 ? 'selesai' : 'perlu_tinjauan',
          summary: `${chapterLabel} selesai 5 Gerbang (${qcStatus} · Skor ${faseFScore}/100 · ${genRes.fiveGateQc.wordCount} kata · ${genRes.post.ulangan_akhir.pilihan_ganda.length} PG).`,
          metrics: extractPostEditorialMetrics(genRes.post, {
            scoreBefore: 0,
            scoreAfter: faseFScore,
            revisionCycle: genRes.fiveGateQc.revisionCyclesUsed || 1,
            maxRevisionCycles: MAX_EDITORIAL_REVISION_CYCLES,
          }),
          providerUsed: `${genRes.primaryEngine.toUpperCase()} (${genRes.primarySlotId})`,
        });
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: 'fase_f_generator',
            provider: mapEngineBadgeToProvider(genRes.primaryEngine),
            keySlotId: `${genRes.primaryEngine.toUpperCase()} (${genRes.primarySlotId})`,
            chapterId: genRes.post.id,
            chapterTitle: `${chapterLabel} ${genRes.post.meta.judul_bab}`,
            status: 'success',
            detail: `${chapterLabel} Selesai (${qcStatus} · Skor QC ${genRes.fiveGateQc.totalScore}/100 · ${genRes.fiveGateQc.wordCount} kata · ${genRes.post.ulangan_akhir.pilihan_ganda.length} PG + ${genRes.post.ulangan_akhir.esai.length} Esai) & tersimpan ke Firestore.`,
            timestampIso: new Date().toISOString(),
          },
        });
        return true;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Gagal menyusun bab Fase F.';
        emitWorkforceSnapshot();
        if (!isRecoveryPass) {
          retryQueue.push({
            chapterId: catItem.id,
            bookNumber: catItem.bookNumber,
            nomorBab: catItem.nomorBab,
            title: catItem.title,
            action: 'generate_fase_f_chapter',
            attempts: 4,
            lastError: errMsg.slice(0, 220),
            queuedAtIso: new Date().toISOString(),
          });
          emit({ type: 'retry_queue', retryQueue: [...retryQueue] });
        }
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: 'fase_f_generator',
            provider: 'gemini',
            keySlotId: 'RETRY_QUEUE',
            chapterId: catItem.id,
            chapterTitle: `${chapterLabel} ${catItem.title}`,
            status: isRecoveryPass ? 'error' : 'failover',
            detail: isRecoveryPass
              ? `${chapterLabel} Pemulihan otomatis tetap gagal (${errMsg.slice(0, 140)}). Tetap disimpan di Antrean Ulang.`
              : `${chapterLabel} Gagal setelah 4x percobaan lintas provider (${errMsg.slice(0, 120)}) -> Dicatat ke Antrean Ulang & lanjut ke bab berikutnya.`,
            timestampIso: new Date().toISOString(),
          },
        });
        return false;
      }
    }

    const currentPost = workingMap.get(task.chapterId);
    if (!currentPost) return false;

    const agentLabel =
      task.agentRole === 'visual_svg'
        ? 'Agen Visual & SVG Lab'
        : task.agentRole === 'qa_bank_soal'
        ? 'Agen QA Auditor & Bank Soal'
        : 'Agen Materi & SEO';

    emit({
      type: 'log',
      log: {
        id: mkLogId(++logSeq),
        runId,
        command,
        agentRole: task.agentRole,
        provider: task.providerPreference === 'auto' ? 'gemini' : task.providerPreference,
        keySlotId: 'ROTATING...',
        chapterId: currentPost.id,
        chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
        status: 'running',
        detail: `${agentLabel} mulai mengerjakan (${task.action}) dengan rotasi kunci pintar...`,
        timestampIso: new Date().toISOString(),
      },
    });

    try {
      let nextPost: ErlanggaCmsPost = currentPost;
      let usedProvider: AiProviderId = 'gemini';
      let usedSlot = 'GEMINI_KEY_1';
      let resultDetail = '';

      const onTaskFailover = (trace: PoolAttemptTrace) => {
        emit({
          type: 'log',
          log: {
            id: mkLogId(++logSeq),
            runId,
            command,
            agentRole: task.agentRole,
            provider: trace.provider,
            keySlotId: trace.slotId,
            chapterId: currentPost.id,
            chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
            status: 'failover',
            detail: trace.message,
            timestampIso: new Date().toISOString(),
          },
        });
      };

      if (task.action === 'audit') {
        const report = buildProBloggerAuditReport(currentPost);
        const aiRes = await invokeProviderPrompt({
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          jsonMode: true,
          maxTokens: 1024,
          systemPrompt:
            'Anda adalah Agen QA Auditor Senior untuk modul TJKT SMK. Berikan ringkasan audit singkat 2 kalimat Bahasa Indonesia dalam JSON { "overallSummary": string }.',
          userPrompt: `Judul: ${currentPost.meta.judul_bab}\nSkor Saat Ini: ${report.publicationScore}/100\nVisual Score: ${report.scoreBreakdown.visualScore}/35\nSEO Score: ${report.scoreBreakdown.seoStructureScore}/35\nQuiz Score: ${report.scoreBreakdown.curriculumQuizScore}/30\nMasalah Terdeteksi: ${report.missingDiagramSuggestions.join('; ')}`,
          onFailover: onTaskFailover,
        });
        usedProvider = aiRes.provider;
        usedSlot = aiRes.slotId;
        const fiveGateQc = evaluateFiveGateQc(currentPost, {
          auditorEngine: usedProvider,
          auditorSlotId: usedSlot,
          baseReport: report,
        });
        const syncedScore = Math.min(report.publicationScore, fiveGateQc.totalScore);
        let summaryText = `Audit selesai dengan skor ${syncedScore}/100.`;
        try {
          const parsed = parseStructuredJsonObject<{ overallSummary?: string }>(aiRes.text, '');
          if (parsed.overallSummary) summaryText = parsed.overallSummary;
        } catch {
          // Keep fallback summary
        }
        nextPost = {
          ...currentPost,
          last_audit_score: syncedScore,
          last_audit_report: { ...report, fiveGateQc, overallSummary: summaryText },
          catatan_audit_ai: [
            ...report.groupedIssues.visualsAndMedia,
            ...report.groupedIssues.contentAndSeo,
            ...report.groupedIssues.curriculumAndQuiz,
          ].slice(0, 20),
          updated_at: new Date().toISOString(),
        };
        resultDetail = `Audit selesai: Skor ${syncedScore}/100 (Pro ${report.publicationScore} · 5-Gate ${fiveGateQc.totalScore}) — ${summaryText.slice(0, 110)}`;
      } else if (task.action === 'fix_svg') {
        const subContext = currentPost.sub_bab
          .map((s) => `${s.kode_sub}. ${s.judul_sub}: ${stripHtmlToTheoryText(s.uraian_html).slice(0, 300)}`)
          .join('\n');
        let heroCaption = `Visualisasi arsitektur konsep inti ${currentPost.meta.judul_bab}.`;
        let heroSvg = '';
        let svgEngineNote = 'FALLBACK_CONTEXTUAL_SVG';
        try {
          const svgSmartRes = await sharedAiKeyPool.executeWithSmartRetry<{
            caption: string;
            svg: string;
          }>({
            preferredProvider: task.providerPreference,
            allowCrossProviderFailover,
            disabledSlots,
            maxAttempts: 4,
            jsonMode: true,
            maxTokens: 5000,
            systemPrompt: `${svgSystemInstruction}\n\nKembalikan HANYA objek JSON valid dengan kunci: { "caption": string, "svgCode": string }.`,
            userPrompt: `Judul Artikel: ${currentPost.meta.judul_bab}\nMapel: ${currentPost.meta.mapel}\nInstruksi Tambahan: ${task.instruction}\n\nRingkasan Materi:\n${currentPost.pendahuluan.teks_pengantar}\n${subContext}`,
            parseAndValidate: (rawText) => {
              let parsedSvg: { caption?: string; svgCode?: string } = {};
              try {
                parsedSvg = parseStructuredJsonObject<{ caption?: string; svgCode?: string }>(
                  rawText,
                  'Format JSON SVG tidak valid.'
                );
              } catch {
                const rawSvgMatch = rawText.match(/<svg[\s\S]*<\/svg>/i);
                if (rawSvgMatch) {
                  parsedSvg = {
                    svgCode: rawSvgMatch[0],
                    caption: `Diagram visual ${currentPost.meta.judul_bab}`,
                  };
                } else {
                  throw new Error('Respons SVG dari model tidak mengandung kode <svg> valid.');
                }
              }
              let candidateSvg = String(parsedSvg.svgCode || '').trim();
              if (/<svg\b/i.test(candidateSvg) && !/<\/svg>/i.test(candidateSvg)) {
                candidateSvg = `${candidateSvg}</svg>`;
              }
              const sanitized = sanitizeTheorySvg(candidateSvg);
              return {
                caption:
                  String(parsedSvg.caption || '').trim() ||
                  `Visualisasi arsitektur konsep inti ${currentPost.meta.judul_bab}.`,
                svg: scopeSvgDefsIds(sanitized.svg),
              };
            },
            onFailover: (trace) => {
              if (trace.outcome === 'failover') onTaskFailover(trace);
            },
          });
          usedProvider = svgSmartRes.provider;
          usedSlot = svgSmartRes.slotId;
          heroCaption = svgSmartRes.data.caption;
          heroSvg = svgSmartRes.data.svg;
          svgEngineNote = `${svgSmartRes.engine.toUpperCase()} · ${usedSlot}`;
        } catch {
          usedProvider = 'gemini';
          usedSlot = 'SVG_CONTEXT_FALLBACK';
          heroSvg = scopeSvgDefsIds(
            sanitizeTheorySvg(
              buildContextualNetworkSvgFallback({
                title: currentPost.meta.judul_bab,
                subtitle: heroCaption,
                mapel: currentPost.meta.mapel,
                kodeSub: 'HERO',
              })
            ).svg
          );
        }

        const newHero = {
          id: `vis-agent-${currentPost.id}-${Date.now()}`,
          placement: 'hero' as const,
          target_sub_kode: 'hero',
          type: 'SVG' as const,
          judul: `Diagram Konsep ${currentPost.meta.judul_bab}`,
          caption: heroCaption,
          svg_code: heroSvg,
          token_cost: 0,
          consistency_note: `Dihasilkan oleh ${agentLabel} (${svgEngineNote}).`,
        };

        const draft: ErlanggaCmsPost = {
          ...currentPost,
          visual_assets: [
            newHero,
            ...currentPost.visual_assets.filter((v) => v.placement !== 'hero'),
          ],
          status: currentPost.blogger_post_id ? 'needs_sync' : currentPost.status,
          updated_at: new Date().toISOString(),
        };
        const refreshed = buildProBloggerAuditReport(draft);
        const fiveGateQc = evaluateFiveGateQc(draft, { baseReport: refreshed });
        const syncedScore = Math.min(refreshed.publicationScore, fiveGateQc.totalScore);
        nextPost = {
          ...draft,
          last_audit_score: syncedScore,
          last_audit_report: { ...refreshed, fiveGateQc },
        };
        resultDetail = `Visual SVG Hero diperbarui (${svgEngineNote}). Skor baru: ${syncedScore}/100.`;
      } else if (task.action === 'bank_soal') {
        const digest = currentPost.sub_bab
          .map(
            (s) =>
              `${s.kode_sub}. ${s.judul_sub}: ${stripHtmlToTheoryText(s.uraian_html).slice(0, 700)}`
          )
          .join('\n');
        let candidateUlangan = currentPost.ulangan_akhir;
        let usedSourceLabel = 'CONTEXTUAL_BANK_SOAL';
        try {
          const quizSmartRes = await sharedAiKeyPool.executeWithSmartRetry<
            ReturnType<typeof normalizeGeneratedBankSoal>
          >({
            preferredProvider: task.providerPreference,
            allowCrossProviderFailover,
            disabledSlots,
            maxAttempts: 4,
            jsonMode: true,
            maxTokens: 6500,
            systemPrompt:
              'Anda adalah Agen Bank Soal SMK TJKT Simonmurd. Susun JSON valid dengan struktur WAJIB: ' +
              '{ "ringkasan_cakupan": string, "pilihan_ganda": [{ "nomor": 1..15, "pertanyaan": string, "opsi": [5 string bersih tanpa a./b.], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string }], "esai": [{ "nomor": 1..5, "pertanyaan": string, "kunci_jawaban": string, "rubrik_penilaian": string }], "praktik_detail": [{ "nomor": 1..2, "judul": string, "instruksi": string, "panduan_kerja": string, "rubrik_penilaian": string }] }.',
            userPrompt: `Mapel: ${currentPost.meta.mapel}\nJudul Bab: ${currentPost.meta.judul_bab}\nInstruksi: ${task.instruction}\n\nMateri:\n${digest}`,
            parseAndValidate: (rawText) => {
              const parsed = parseStructuredJsonObject<Record<string, unknown>>(
                rawText,
                'Format JSON bank soal tidak valid.'
              );
              const normalized = normalizeGeneratedBankSoal(parsed, currentPost.meta.judul_bab);
              if (normalized.ulanganAkhir.pilihan_ganda.length < 5) {
                throw new Error('Jumlah PG yang dihasilkan terlalu sedikit (< 5).');
              }
              return normalized;
            },
            onFailover: (trace) => {
              if (trace.outcome === 'failover') onTaskFailover(trace);
            },
          });
          usedProvider = quizSmartRes.provider;
          usedSlot = quizSmartRes.slotId;
          usedSourceLabel = `${quizSmartRes.engine.toUpperCase()} (${usedSlot})`;
          candidateUlangan = {
            ...quizSmartRes.data.ulanganAkhir,
            pilihan_ganda: mergeBankSoalMcqBatches(
              quizSmartRes.data.ulanganAkhir.pilihan_ganda,
              currentPost.ulangan_akhir?.pilihan_ganda || [],
              15
            ),
          };
        } catch {
          usedProvider = 'gemini';
          usedSlot = 'BANK_SOAL_COMPLETER';
        }

        const completedUlangan = ensureFifteenBankSoalQuestions(candidateUlangan, currentPost);
        const patched = applyBankSoalToPost(currentPost, completedUlangan);
        const refreshed = buildProBloggerAuditReport(patched);
        const fiveGateQc = evaluateFiveGateQc(patched, { baseReport: refreshed });
        const syncedScore = Math.min(refreshed.publicationScore, fiveGateQc.totalScore);
        nextPost = {
          ...patched,
          last_audit_score: syncedScore,
          last_audit_report: { ...refreshed, fiveGateQc },
          status: currentPost.blogger_post_id ? 'needs_sync' : currentPost.status,
          updated_at: new Date().toISOString(),
        };
        resultDetail = `Bank Soal lengkap (${completedUlangan.pilihan_ganda.length} PG HOTS, ${completedUlangan.esai.length} Esai, ${completedUlangan.praktik_detail?.length || 0} Praktik) dibuat via ${usedSourceLabel}. Skor: ${syncedScore}/100.`;
      } else {
        const compactContext = {
          meta: currentPost.meta,
          pendahuluan: currentPost.pendahuluan,
          sub_bab: currentPost.sub_bab.map((s) => ({
            kode_sub: s.kode_sub,
            judul_sub: s.judul_sub,
            uraian_html: s.uraian_html.slice(0, 1800),
            info_tik: s.info_tik,
            contoh_soal: s.contoh_soal,
          })),
          rangkuman: currentPost.rangkuman,
        };
        const editSmartRes = await sharedAiKeyPool.executeWithSmartRetry<
          TargetedEditPatch & { changeSummary?: string }
        >({
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          maxAttempts: 4,
          jsonMode: true,
          maxTokens: 6500,
          systemPrompt:
            'Anda adalah Agen Materi & SEO Kurikulum TJKT Simonmurd berstandar Buku Erlangga. Kembalikan JSON patch untuk memperbaiki materi/SEO/contoh kasus menjadi 3–5 sub-bab terstruktur dan 1.500–2.500 kata dengan penjelasan MENGAPA & BAGAIMANA yang mendalam: { "changeSummary": string, "meta"?: {...}, "pendahuluan"?: {...}, "rangkuman"?: string[], "sub_bab_updates"?: [{ "kode_sub": string, "judul_sub"?: string, "uraian_html"?: string, "info_tik"?: string, "contoh_soal"?: { "soal": string, "penyelesaian": string } }] }. Gunakan HTML semantik bersih (<p> <= 85 kata, <h3>, <ul>, <li>, <table>, <pre><code>).',
          userPrompt: `Instruksi: ${task.instruction}\n\nKonteks Bab:\n${JSON.stringify(compactContext)}`,
          parseAndValidate: (rawText) =>
            parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              rawText,
              'Format JSON revisi materi tidak valid.'
            ),
          onFailover: (trace) => {
            if (trace.outcome === 'failover') onTaskFailover(trace);
          },
        });
        usedProvider = editSmartRes.provider;
        usedSlot = editSmartRes.slotId;

        const patched = applyTargetedEditPatch(currentPost, editSmartRes.data);
        const refreshed = buildProBloggerAuditReport(patched);
        const fiveGateQc = evaluateFiveGateQc(patched, { baseReport: refreshed });
        const syncedScore = Math.min(refreshed.publicationScore, fiveGateQc.totalScore);
        nextPost = {
          ...patched,
          last_audit_score: syncedScore,
          last_audit_report: { ...refreshed, fiveGateQc },
          status: currentPost.blogger_post_id ? 'needs_sync' : currentPost.status,
          updated_at: new Date().toISOString(),
        };
        resultDetail = `${editSmartRes.data.changeSummary || 'Materi & SEO dioptimalkan'} (${editSmartRes.engine.toUpperCase()} · ${usedSlot}). Skor: ${syncedScore}/100.`;
      }

      workingMap.set(nextPost.id, nextPost);
      updatedIds.add(nextPost.id);

      emit({
        type: 'post_updated',
        post: nextPost,
        sourceModel: `${usedProvider}:${usedSlot}`,
      });

      const mappedFromRole: ActiveEditorialRoleId =
        task.agentRole === 'visual_svg'
          ? 'visual_svg'
          : task.agentRole === 'qa_bank_soal'
          ? task.action === 'audit'
            ? 'qa_auditor'
            : 'qa_bank_soal'
          : 'materi_seo';
      const scoreBeforeSingle = currentPost.last_audit_score ?? evaluateFiveGateQc(currentPost).totalScore;
      const scoreAfterSingle = nextPost.last_audit_score ?? evaluateFiveGateQc(nextPost).totalScore;
      tracker.recordHandoff({
        fromRole: mappedFromRole,
        toRole: mappedFromRole === 'qa_auditor' ? 'orchestrator' : 'qa_auditor',
        chapterId: nextPost.id,
        chapterTitle: `${nextPost.meta.nomor_bab} · ${nextPost.meta.judul_bab}`,
        status: 'selesai',
        summary: resultDetail || `${agentLabel} menuntaskan tugas (${task.action}).`,
        metrics: extractPostEditorialMetrics(nextPost, {
          scoreBefore: scoreBeforeSingle,
          scoreAfter: scoreAfterSingle,
        }),
        providerUsed: `${usedProvider.toUpperCase()} (${usedSlot})`,
      });

      emit({
        type: 'log',
        log: {
          id: mkLogId(++logSeq),
          runId,
          command,
          agentRole: task.agentRole,
          provider: usedProvider,
          keySlotId: usedSlot,
          chapterId: nextPost.id,
          chapterTitle: `${nextPost.meta.nomor_bab} · ${nextPost.meta.judul_bab}`,
          status: 'success',
          detail: resultDetail,
          timestampIso: new Date().toISOString(),
        },
      });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menjalankan sub-tugas.';
      const mappedErrRole: ActiveEditorialRoleId =
        task.agentRole === 'visual_svg'
          ? 'visual_svg'
          : task.agentRole === 'qa_bank_soal'
          ? task.action === 'audit'
            ? 'qa_auditor'
            : 'qa_bank_soal'
          : 'materi_seo';
      tracker.recordHandoff({
        fromRole: mappedErrRole,
        toRole: 'orchestrator',
        chapterId: currentPost.id,
        chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
        status: 'kendala_fallback',
        summary: `${agentLabel} mengalami kendala saat menjalankan (${task.action}).`,
        errorReason: msg.slice(0, 360),
        metrics: extractPostEditorialMetrics(currentPost),
        providerUsed: 'EXHAUSTED',
      });
      emit({
        type: 'log',
        log: {
          id: mkLogId(++logSeq),
          runId,
          command,
          agentRole: task.agentRole,
          provider: task.providerPreference === 'auto' ? 'gemini' : task.providerPreference,
          keySlotId: 'EXHAUSTED',
          chapterId: currentPost.id,
          chapterTitle: `${currentPost.meta.nomor_bab} · ${currentPost.meta.judul_bab}`,
          status: 'error',
          detail: msg.slice(0, 400),
          timestampIso: new Date().toISOString(),
        },
      });
      return false;
    }
  };

  const canRunConcurrent =
    autoPilot &&
    tasks.length > 1 &&
    sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSlots).hadirCount >= 4 &&
    tasks.every(
      (t) => t.action === 'generate_fase_f_chapter' || t.action === 'remaster_legacy'
    );

  if (canRunConcurrent) {
    const batchSize = 2;
    for (let idx = 0; idx < tasks.length; idx += batchSize) {
      if (signal?.aborted) break;
      const chunk = tasks.slice(idx, idx + batchSize);
      await Promise.all(
        chunk.map((task, offset) => executeSingleTask(task, idx + offset, tasks.length, false))
      );
      if (idx + batchSize < tasks.length && !signal?.aborted) {
        await sleepWithAbort(INTER_CHAPTER_COOLDOWN_MS, signal);
      }
    }
  } else {
    for (let idx = 0; idx < tasks.length; idx++) {
      if (signal?.aborted) break;
      await executeSingleTask(tasks[idx], idx, tasks.length, false);
      if (idx < tasks.length - 1 && !signal?.aborted) {
        await sleepWithAbort(INTER_CHAPTER_COOLDOWN_MS, signal);
      }
    }
  }

  // Automatic 1-pass Recovery over Retry Queue if any chapters failed
  if (retryQueue.length > 0 && !signal?.aborted) {
    const queuedSnapshot = [...retryQueue];
    retryQueue.length = 0;
    emit({ type: 'retry_queue', retryQueue: [] });

    emit({
      type: 'log',
      log: {
        id: mkLogId(++logSeq),
        runId,
        command,
        agentRole: 'orchestrator',
        provider: 'system',
        keySlotId: 'AUTO_RECOVERY',
        status: 'failover',
        detail: `Menjalankan putaran pemulihan otomatis untuk ${queuedSnapshot.length} item di Antrean Ulang setelah jeda aman 3,5 detik...`,
        timestampIso: new Date().toISOString(),
      },
    });

    await sleepWithAbort(RECOVERY_PASS_COOLDOWN_MS, signal);

    for (let rIdx = 0; rIdx < queuedSnapshot.length; rIdx++) {
      if (signal?.aborted) {
        retryQueue.push(queuedSnapshot[rIdx]);
        continue;
      }
      const q = queuedSnapshot[rIdx];
      const isLegacyRetry = q.action === 'remaster_legacy';
      const legacySrc = isLegacyRetry ? legacyById.get(q.chapterId) : undefined;
      const recovered = await executeSingleTask(
        {
          chapterId: q.chapterId,
          ...(isLegacyRetry ? {} : { catalogId: q.chapterId }),
          agentRole: isLegacyRetry ? 'legacy_remaster' : 'fase_f_generator',
          action: isLegacyRetry ? 'remaster_legacy' : 'generate_fase_f_chapter',
          providerPreference: 'auto',
          instruction: command,
          ...(legacySrc ? { legacySource: legacySrc } : {}),
        },
        rIdx,
        queuedSnapshot.length,
        true
      );
      if (!recovered) {
        retryQueue.push({
          ...q,
          attempts: q.attempts + 4,
          queuedAtIso: new Date().toISOString(),
        });
      }
      if (rIdx < queuedSnapshot.length - 1 && !signal?.aborted) {
        await sleepWithAbort(INTER_CHAPTER_COOLDOWN_MS, signal);
      }
    }
    emit({ type: 'retry_queue', retryQueue: [...retryQueue] });
  }

  emitWorkforceSnapshot();
  const abortedNote = signal?.aborted ? ' (dihentikan pengguna, progres bab selesai sudah tersimpan)' : '';
  const queueNote =
    retryQueue.length > 0
      ? ` ${retryQueue.length} item masuk Antrean Ulang untuk dicoba kembali.`
      : '';

  const doneSummary = `Selesai mengeksekusi ${tasks.length} sub-tugas delegasi (${updatedIds.size} item berhasil disimpan ke studio & Firestore).${queueNote}${abortedNote}`;
  tracker.finalizeRun(doneSummary, retryQueue.length > 0);

  emit({
    type: 'done',
    runId,
    updatedCount: updatedIds.size,
    failedCount: retryQueue.length,
    retryQueue: [...retryQueue],
    summary: doneSummary,
  });
}

function mapEngineBadgeToProvider(engine: string): AiProviderId {
  if (engine === 'gemini') return 'gemini';
  if (engine === 'claude') return 'claude';
  return 'openai';
}
