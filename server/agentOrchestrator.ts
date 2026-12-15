import { createHash } from 'node:crypto';
import type {
  AgentDelegationLog,
  AiProviderId,
  ApiKeySlotId,
  ErlanggaCmsPost,
  OrchestratorRetryItem,
} from '../src/types/erlanggaCms.ts';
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
  runFiveGateErlanggaPipeline,
  type FiveGateLegacySource,
} from './fiveGatePipeline.ts';
import type { WorkforceRosterSnapshot } from '../src/types/erlanggaCms.ts';
import { buildProBloggerAuditReport } from '../src/utils/cmsQaAudit.ts';
import { normalizeGeneratedBankSoal } from '../src/utils/bankSoalGenerator.ts';
import { sanitizeTheorySvg } from '../src/utils/svgSanitizer.ts';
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
  const mentionsFaseFScope =
    /\b(fase\s*f|45\s*bab|semua\s*buku|kerangka\s*kurikulum|buku\s*[1-5]|generate\s+massal|susun\s+bab|buat(?:kan)?\s+(?:semua\s+)?bab|lengkapi|belum\s+dibuat|lanjutkan\s+sisa|retry\s*queue|antrean\s+ulang|auto[-\s]?pilot|pabrik\s*konten)\b/i.test(
      lower
    );

  if (!mentionsFaseFScope) return null;

  // Detect if user asks to audit/edit existing posts rather than generate missing Fase F chapters
  const isPureExistingEdit =
    /\bkelas\s*x\b/i.test(lower) && !/\bkelas\s*xi\b|\bkelas\s*xii\b|\bfase\s*f\b|\bbuku\s*[1-5]\b/i.test(lower);
  if (isPureExistingEdit) return null;

  const { chapterMatchMap } = buildFaseFCatalogSnapshot(posts);

  // Extract explicit book numbers and ranges (e.g. "Buku 3", "Buku 1 sampai 5", "Buku 2-4")
  const requestedBooks = new Set<number>();
  for (const m of lower.matchAll(/\bbuku\s*(?:ke[-\s]*)?([1-5])\s*(?:-|–|sampai(?:\s+dengan)?|s\.?d\.?|hingga|to)\s*(?:buku\s*(?:ke[-\s]*)?)?([1-5])\b/gi)) {
    const start = Math.min(Number(m[1]), Number(m[2]));
    const end = Math.max(Number(m[1]), Number(m[2]));
    for (let b = start; b <= end; b++) requestedBooks.add(b);
  }
  for (const m of lower.matchAll(/\bbuku\s*(?:ke[-\s]*)?([1-5])\b/gi)) {
    requestedBooks.add(Number(m[1]));
  }
  if (/\b(?:semua\s+buku|seluruh\s+buku|5\s+buku|45\s+bab)\b/i.test(lower)) {
    requestedBooks.clear();
  }

  // Extract explicit chapter numbers and ranges (e.g. "Bab 9", "Bab 1-3", "Bab 5 sampai 9")
  const requestedBabNums = new Set<number>();
  for (const m of lower.matchAll(/\bbab\s*(?:ke[-\s]*)?(\d{1,2})\s*(?:-|–|sampai(?:\s+dengan)?|s\.?d\.?|hingga|to)\s*(?:bab\s*(?:ke[-\s]*)?)?(\d{1,2})\b/gi)) {
    const start = Math.max(1, Math.min(Number(m[1]), Number(m[2])));
    const end = Math.min(12, Math.max(Number(m[1]), Number(m[2])));
    for (let c = start; c <= end; c++) requestedBabNums.add(c);
  }
  for (const m of lower.matchAll(/\bbab\s*(?:ke[-\s]*)?(\d{1,2})\b/gi)) {
    requestedBabNums.add(Number(m[1]));
  }

  const wantsMissingOnly =
    /\b(belum\s*dibuat|sisa|kurang|lanjutkan|missing|lengkap[ia])\b/i.test(lower) ||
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
    const cap = Math.max(1, Math.min(45, Number(limitMatch[1])));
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
    requestedBooks.size > 0
      ? `Buku ${Array.from(requestedBooks).sort().join(', ')}`
      : 'Fase F (Buku 1–5)';

  return {
    summary: `Rencana delegasi massal ${bookDesc}: ${tasks.length} bab akan disusun lengkap (Materi + SVG + 15 Soal QA) dan disimpan otomatis ke Firebase Firestore.`,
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

export async function runMultiAgentOrchestration(params: {
  command: string;
  posts: ErlanggaCmsPost[];
  activePostId?: string;
  autoPilot?: boolean;
  legacyPosts?: FiveGateLegacySource[];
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

  const wantsLegacyRemaster =
    legacyPosts.length > 0 &&
    /\b(modernisasi|remaster|postingan\s+lama|blogger\s+lama|standar\s+buku\s+pro|legacy|update\s+blogger)\b/i.test(
      command
    );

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
      chapterId: `blogger-${src.bloggerPostId}`,
      agentRole: 'legacy_remaster',
      action: 'remaster_legacy',
      providerPreference: 'auto',
      instruction: command,
      legacySource: src,
    }));
    planSummary = `Rencana Modernisasi Standar Buku Pro untuk ${tasks.length} postingan lama Blogger (mempertahankan URL, label & tanggal asli).`;
    plannerSlot = 'LEGACY_REMASTER_ENGINE';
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
          'Anda adalah Kepala Agen AI CMS (Master Orchestrator) untuk platform kurikulum SMK TJKT Simonmurd. ' +
          'Anda memiliki akses penuh ke bab studio SAAT INI maupun 45 bab Kerangka Kurikulum Fase F (Buku 1–5). ' +
          'Pecah instruksi admin menjadi sub-tugas terstruktur untuk Sub-Agen Spesialis:\n' +
          '- "qa_bank_soal" (action: "audit" | "bank_soal")\n' +
          '- "visual_svg" (action: "fix_svg")\n' +
          '- "materi_seo" (action: "optimize_materi_seo" | "targeted_edit")\n' +
          '- "fase_f_generator" (action: "generate_fase_f_chapter", gunakan catalogId dari daftar Fase F belum_dibuat jika diminta membuat bab baru Buku 1–5).\n' +
          'Balas HANYA JSON valid: { "summary": string, "tasks": [{ "chapterId": string, "catalogId"?: string, "agentRole": string, "action": string, "providerPreference": "auto"|"gemini"|"openai"|"claude", "instruction": string }] }.',
        userPrompt:
          `Perintah Admin:\n"${command}"\n\n` +
          `Ringkasan 5 Buku Fase F:\n${JSON.stringify(faseFSnapshot.books)}\n\n` +
          `Bab Fase F Belum Dibuat (${missingFaseFSummary.length}):\n${JSON.stringify(missingFaseFSummary.slice(0, 45))}\n\n` +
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
    legacyPosts.map((src) => [`blogger-${src.bloggerPostId}`, src])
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
      const postId = `blogger-${src.bloggerPostId}`;
      const labelTitle = `[Legacy Blogger] ${src.title}`;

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
          detail: `${labelTitle} ${isRecoveryPass ? '[Putaran Pemulihan] ' : ''}Memulai modernisasi 5 Gerbang Standar Buku Pro (${index + 1}/${totalCount}) tanpa mengubah URL & label asli...`,
          timestampIso: new Date().toISOString(),
        },
      });

      try {
        const remasterRes = await runFiveGateErlanggaPipeline({
          id: postId,
          bookTitle: 'Artikel Pro Simonmurd',
          nomorBab: 'Artikel Pro',
          title: src.title,
          mapel: src.labels[0] || 'TJKT / Kurikulum Merdeka',
          labels: src.labels,
          legacySource: src,
          includeHeroSvg: true,
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          svgSystemInstruction,
          scopeSvgDefsIds,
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
            detail: `${labelTitle} Selesai dimodernisasi (Skor ${oldScore} → ${remasterRes.fiveGateQc.totalScore}/100 · ${remasterRes.fiveGateQc.editorialStatus === 'LOLOS_TERBIT' ? 'Lolos Terbit' : 'Revisi Redaksi'}). Siap di-Update ke Blogger.`,
            timestampIso: new Date().toISOString(),
          },
        });
        return true;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Gagal memodernisasi postingan lama.';
        emitWorkforceSnapshot();
        if (!isRecoveryPass) {
          retryQueue.push({
            chapterId: postId,
            nomorBab: 'Artikel Pro',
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
          detail: `${chapterLabel} ${isRecoveryPass ? '[Putaran Pemulihan] ' : ''}Memulai Alur 5 Gerbang Erlangga (${index + 1}/${totalCount}): Materi 1.500–2.200 kata + Diagram <svg> + 15 Soal HOTS + Sidang Redaksi...`,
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
        let summaryText = `Audit selesai dengan skor ${report.publicationScore}/100.`;
        try {
          const parsed = parseStructuredJsonObject<{ overallSummary?: string }>(aiRes.text, '');
          if (parsed.overallSummary) summaryText = parsed.overallSummary;
        } catch {
          // Keep fallback summary
        }
        nextPost = {
          ...currentPost,
          last_audit_score: report.publicationScore,
          last_audit_report: { ...report, overallSummary: summaryText },
          catatan_audit_ai: [
            ...report.groupedIssues.visualsAndMedia,
            ...report.groupedIssues.contentAndSeo,
            ...report.groupedIssues.curriculumAndQuiz,
          ].slice(0, 20),
          updated_at: new Date().toISOString(),
        };
        resultDetail = `Audit selesai: Skor ${report.publicationScore}/100 (${summaryText.slice(0, 120)})`;
      } else if (task.action === 'fix_svg') {
        const subContext = currentPost.sub_bab
          .map((s) => `${s.kode_sub}. ${s.judul_sub}: ${stripHtmlToTheoryText(s.uraian_html).slice(0, 300)}`)
          .join('\n');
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

        const newHero = {
          id: `vis-agent-${currentPost.id}-${Date.now()}`,
          placement: 'hero' as const,
          target_sub_kode: 'hero',
          type: 'SVG' as const,
          judul: `Diagram Konsep ${currentPost.meta.judul_bab}`,
          caption: svgSmartRes.data.caption,
          svg_code: svgSmartRes.data.svg,
          token_cost: 0,
          consistency_note: `Dihasilkan oleh ${agentLabel} (${svgSmartRes.engine.toUpperCase()} · ${usedSlot}).`,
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
        nextPost = {
          ...draft,
          last_audit_score: refreshed.publicationScore,
          last_audit_report: refreshed,
        };
        resultDetail = `Visual SVG Hero diperbarui via ${svgSmartRes.engine.toUpperCase()} (${usedSlot}). Skor baru: ${refreshed.publicationScore}/100.`;
      } else if (task.action === 'bank_soal') {
        const digest = currentPost.sub_bab
          .map(
            (s) =>
              `${s.kode_sub}. ${s.judul_sub}: ${stripHtmlToTheoryText(s.uraian_html).slice(0, 700)}`
          )
          .join('\n');
        const quizSmartRes = await sharedAiKeyPool.executeWithSmartRetry<
          ReturnType<typeof normalizeGeneratedBankSoal>
        >({
          preferredProvider: task.providerPreference,
          allowCrossProviderFailover,
          disabledSlots,
          maxAttempts: 4,
          jsonMode: true,
          maxTokens: 6144,
          systemPrompt:
            'Anda adalah Agen Bank Soal SMK TJKT Simonmurd. Susun JSON valid dengan struktur WAJIB: ' +
            '{ "ringkasan_cakupan": string, "pilihan_ganda": [{ "nomor": 1..10, "pertanyaan": string, "opsi": [5 string bersih tanpa a./b.], "kunci": "a"|"b"|"c"|"d"|"e", "pembahasan": string }], "esai": [{ "nomor": 1..5, "pertanyaan": string, "kunci_jawaban": string, "rubrik_penilaian": string }], "praktik_detail": [{ "nomor": 1..2, "judul": string, "instruksi": string, "panduan_kerja": string, "rubrik_penilaian": string }] }.',
          userPrompt: `Mapel: ${currentPost.meta.mapel}\nJudul Bab: ${currentPost.meta.judul_bab}\nInstruksi: ${task.instruction}\n\nMateri:\n${digest}`,
          parseAndValidate: (rawText) => {
            const parsed = parseStructuredJsonObject<Record<string, unknown>>(
              rawText,
              'Format JSON bank soal tidak valid.'
            );
            return normalizeGeneratedBankSoal(parsed, currentPost.meta.judul_bab);
          },
          onFailover: (trace) => {
            if (trace.outcome === 'failover') onTaskFailover(trace);
          },
        });
        usedProvider = quizSmartRes.provider;
        usedSlot = quizSmartRes.slotId;

        const patched = applyTargetedEditPatch(currentPost, {
          ulangan_akhir: quizSmartRes.data.ulanganAkhir,
        });
        const refreshed = buildProBloggerAuditReport(patched);
        nextPost = {
          ...patched,
          last_audit_score: refreshed.publicationScore,
          last_audit_report: refreshed,
          status: currentPost.blogger_post_id ? 'needs_sync' : currentPost.status,
          updated_at: new Date().toISOString(),
        };
        resultDetail = `Bank Soal baru (${quizSmartRes.data.ulanganAkhir.pilihan_ganda.length} PG, ${quizSmartRes.data.ulanganAkhir.esai.length} Esai, ${quizSmartRes.data.ulanganAkhir.praktik_detail?.length || 0} Praktik) dibuat via ${quizSmartRes.engine.toUpperCase()} (${usedSlot}).`;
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
          maxTokens: 5000,
          systemPrompt:
            'Anda adalah Agen Materi & SEO Kurikulum TJKT Simonmurd. Kembalikan JSON patch untuk memperbaiki materi/SEO/contoh kasus secara terarah: { "changeSummary": string, "meta"?: {...}, "pendahuluan"?: {...}, "rangkuman"?: string[], "sub_bab_updates"?: [{ "kode_sub": string, "judul_sub"?: string, "uraian_html"?: string, "info_tik"?: string, "contoh_soal"?: { "soal": string, "penyelesaian": string } }] }. Gunakan HTML semantik bersih (<p>, <h3>, <ul>, <li>, <code>).',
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
        nextPost = {
          ...patched,
          last_audit_score: refreshed.publicationScore,
          last_audit_report: refreshed,
          status: currentPost.blogger_post_id ? 'needs_sync' : currentPost.status,
          updated_at: new Date().toISOString(),
        };
        resultDetail = `${editSmartRes.data.changeSummary || 'Materi & SEO dioptimalkan'} (${editSmartRes.engine.toUpperCase()} · ${usedSlot}). Skor: ${refreshed.publicationScore}/100.`;
      }

      workingMap.set(nextPost.id, nextPost);
      updatedIds.add(nextPost.id);

      emit({
        type: 'post_updated',
        post: nextPost,
        sourceModel: `${usedProvider}:${usedSlot}`,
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

  emit({
    type: 'done',
    runId,
    updatedCount: updatedIds.size,
    failedCount: retryQueue.length,
    retryQueue: [...retryQueue],
    summary: `Selesai mengeksekusi ${tasks.length} sub-tugas delegasi (${updatedIds.size} item berhasil disimpan ke studio & Firestore).${queueNote}${abortedNote}`,
  });
}

function mapEngineBadgeToProvider(engine: string): AiProviderId {
  if (engine === 'gemini') return 'gemini';
  if (engine === 'claude') return 'claude';
  return 'openai';
}
