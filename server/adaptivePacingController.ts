import { GoogleGenAI } from '@google/genai';
import type {
  ActiveEditorialRoleId,
  AdaptivePacingDecision,
  AdaptivePacingMode,
  AgentQueueControlState,
  AgentQueueJob,
  EditorialHandoffReport,
  ErlanggaCmsPost,
  WorkforceRosterSnapshot,
} from '../src/types/erlanggaCms.ts';
import { scanChaptersBelow100 } from '../src/utils/cmsQaAudit.ts';
import { sharedAiKeyPool } from './aiKeyPool.ts';

export const GEMINI_PACING_PRIMARY_MODEL = 'gemini-4-hydrogen';
export const GEMINI_PACING_FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const VALID_PACING_MODES: AdaptivePacingMode[] = [
  'normal',
  'dipercepat',
  'hati_hati',
  'jeda_sementara',
];

const VALID_DIVISIONS: ActiveEditorialRoleId[] = [
  'orchestrator',
  'materi_seo',
  'visual_svg',
  'qa_bank_soal',
  'qa_auditor',
];

export const PACING_BOUNDS_BY_MODE: Record<
  AdaptivePacingMode,
  { minBatch: number; maxBatch: number; minDelaySec: number; maxDelaySec: number; defaultBatch: number; defaultDelaySec: number }
> = {
  dipercepat: {
    minBatch: 1,
    maxBatch: 2,
    minDelaySec: 180,
    maxDelaySec: 360,
    defaultBatch: 2,
    defaultDelaySec: 240,
  },
  normal: {
    minBatch: 1,
    maxBatch: 1,
    minDelaySec: 300,
    maxDelaySec: 600,
    defaultBatch: 1,
    defaultDelaySec: 360,
  },
  hati_hati: {
    minBatch: 1,
    maxBatch: 1,
    minDelaySec: 900,
    maxDelaySec: 1800,
    defaultBatch: 1,
    defaultDelaySec: 900,
  },
  jeda_sementara: {
    minBatch: 0,
    maxBatch: 0,
    minDelaySec: 1200,
    maxDelaySec: 3600,
    defaultBatch: 0,
    defaultDelaySec: 1800,
  },
};

export interface AdaptivePacingSnapshotInput {
  jobs: AgentQueueJob[];
  control: AgentQueueControlState;
  posts: ErlanggaCmsPost[];
  recentHandoffs: Array<Omit<EditorialHandoffReport, 'ownerUid'>>;
  workforce: WorkforceRosterSnapshot;
  recoveredStaleCount: number;
  disabledSlots?: Set<string>;
  nowMs?: number;
}

export interface RawGeminiPacingProposal {
  mode?: unknown;
  recommendedBatchSize?: unknown;
  recommendedDelaySeconds?: unknown;
  priorityChapterId?: unknown;
  priorityDivision?: unknown;
  reason?: unknown;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(num)));
}

/**
 * Enforces strict server-side safety guardrails on any Gemini API pacing recommendation
 * so the background queue can never enter runaway loops or exhaust API quotas.
 */
export function clampAdaptivePacingDecision(params: {
  proposal: RawGeminiPacingProposal;
  queuedJobs: AgentQueueJob[];
  workforce: WorkforceRosterSnapshot;
  recentFailedCount: number;
  recoveredStaleCount: number;
  providerUsed: string;
  nowMs?: number;
}): AdaptivePacingDecision {
  const {
    proposal,
    queuedJobs,
    workforce,
    recentFailedCount,
    recoveredStaleCount,
    providerUsed,
    nowMs = Date.now(),
  } = params;

  const rawMode = String(proposal.mode || '').trim().toLowerCase() as AdaptivePacingMode;
  let mode: AdaptivePacingMode = VALID_PACING_MODES.includes(rawMode) ? rawMode : 'normal';

  // Hard safety overrides based on real server resource health
  if (workforce.hadirCount <= 0) {
    mode = 'jeda_sementara';
  } else if (
    mode === 'dipercepat' &&
    (workforce.hadirCount < 2 || workforce.cooldownCount > 0 || recentFailedCount > 0 || recoveredStaleCount > 0)
  ) {
    mode = 'normal';
  } else if (
    (mode === 'normal' || mode === 'dipercepat') &&
    (recentFailedCount >= 2 || (workforce.cooldownCount >= workforce.hadirCount && workforce.cooldownCount > 0))
  ) {
    mode = 'hati_hati';
  }

  const bounds = PACING_BOUNDS_BY_MODE[mode];
  const recommendedBatchSize =
    queuedJobs.length === 0
      ? 0
      : Math.min(
          queuedJobs.length,
          clampInt(proposal.recommendedBatchSize, bounds.minBatch, bounds.maxBatch, bounds.defaultBatch)
        );
  const recommendedDelaySeconds = clampInt(
    proposal.recommendedDelaySeconds,
    bounds.minDelaySec,
    bounds.maxDelaySec,
    bounds.defaultDelaySec
  );

  const validChapterIds = new Set(queuedJobs.map((j) => j.chapterId));
  const rawPriorityChapter =
    typeof proposal.priorityChapterId === 'string' ? proposal.priorityChapterId.trim() : '';
  const priorityChapterId = validChapterIds.has(rawPriorityChapter)
    ? rawPriorityChapter
    : queuedJobs[0]?.chapterId;

  const rawDiv = String(proposal.priorityDivision || '').trim() as ActiveEditorialRoleId;
  const priorityDivision: ActiveEditorialRoleId = VALID_DIVISIONS.includes(rawDiv)
    ? rawDiv
    : 'orchestrator';

  const fallbackReasonByMode: Record<AdaptivePacingMode, string> = {
    dipercepat: `Pool kunci API sehat (${workforce.hadirCount} aktif, 0 cooldown) dan antrean padat (${queuedJobs.length} item), ritme dipercepat aman hingga ${recommendedBatchSize} tugas/batch.`,
    normal: `Ritme kerja normal 1 tugas per batch dengan jeda ${Math.round(recommendedDelaySeconds / 60)} menit menjaga stabilitas 5-Gate Pipeline.`,
    hati_hati: `Terdeteksi beban cooldown/gagal terbaru (${workforce.cooldownCount} cooldown, ${recentFailedCount} gagal), ritme melambat ke mode hati-hati.`,
    jeda_sementara: `Seluruh slot kunci AI sedang cooldown/offline (${workforce.hadirCount} hadir); antrean diberi jeda sementara ${Math.round(recommendedDelaySeconds / 60)} menit agar kuota pulih.`,
  };

  const cleanedReason =
    typeof proposal.reason === 'string' && proposal.reason.trim().length >= 12
      ? proposal.reason.trim().slice(0, 560)
      : fallbackReasonByMode[mode];

  const decidedAtIso = new Date(nowMs).toISOString();
  const nextAllowedRunAt = new Date(nowMs + recommendedDelaySeconds * 1000).toISOString();

  return {
    mode,
    recommendedBatchSize,
    recommendedDelaySeconds,
    nextAllowedRunAt,
    priorityChapterId,
    priorityDivision,
    reason: cleanedReason,
    providerUsed: String(providerUsed || GEMINI_PACING_PRIMARY_MODEL).slice(0, 120),
    decidedAtIso,
  };
}

const PACING_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    mode: {
      type: 'string',
      enum: ['normal', 'dipercepat', 'hati_hati', 'jeda_sementara'],
    },
    recommendedBatchSize: { type: 'integer' },
    recommendedDelaySeconds: { type: 'integer' },
    priorityChapterId: { type: 'string' },
    priorityDivision: {
      type: 'string',
      enum: ['orchestrator', 'materi_seo', 'visual_svg', 'qa_bank_soal', 'qa_auditor'],
    },
    reason: { type: 'string' },
  },
  required: [
    'mode',
    'recommendedBatchSize',
    'recommendedDelaySeconds',
    'priorityDivision',
    'reason',
  ],
};

function parseGeminiPacingJson(rawText: string): RawGeminiPacingProposal {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Respons JSON ritme kerja Gemini tidak valid.');
  }
  return parsed;
}

/**
 * Uses Gemini API (Interactions API: gemini-4-hydrogen with fallback to gemini-3.5-flash-lite)
 * to inspect live queue depth, <100/100 scores, recent errors/revisions, heartbeat health,
 * and Smart Key Pool capacity, then outputs a strictly bounded adaptive pacing decision.
 */
export async function decideAdaptiveQueuePacing(
  input: AdaptivePacingSnapshotInput
): Promise<AdaptivePacingDecision> {
  const nowMs = input.nowMs ?? Date.now();
  const queuedJobs = input.jobs.filter((j) => j.status === 'queued');
  const runningJobs = input.jobs.filter((j) => j.status === 'running');
  const failedJobs = input.jobs.filter((j) => j.status === 'failed');
  const recentErrors = input.jobs
    .filter((j) => Boolean(j.lastError))
    .slice(0, 5)
    .map((j) => ({
      chapterId: j.chapterId,
      title: j.title,
      attempts: j.attempts,
      error: String(j.lastError || '').slice(0, 160),
    }));

  const recentRevisionsCount = input.recentHandoffs
    .slice(0, 15)
    .filter((h) => h.status === 'revisi' || h.status === 'kendala_fallback').length;
  const below100Scan = scanChaptersBelow100(input.posts, 1);

  const fallbackSafetyDecision = (errorNote: string): AdaptivePacingDecision => {
    const mode: AdaptivePacingMode =
      input.workforce.hadirCount <= 0
        ? 'jeda_sementara'
        : failedJobs.length > 0 || input.workforce.cooldownCount > 0
        ? 'hati_hati'
        : 'normal';
    const bounds = PACING_BOUNDS_BY_MODE[mode];
    return clampAdaptivePacingDecision({
      proposal: {
        mode,
        recommendedBatchSize: bounds.defaultBatch,
        recommendedDelaySeconds: bounds.defaultDelaySec,
        priorityChapterId: queuedJobs[0]?.chapterId || '',
        priorityDivision: 'orchestrator',
        reason: `Mode pengaman ritme aktif (${mode}) karena evaluasi Gemini API sementara tidak tersedia (${errorNote.slice(0, 140)}).`,
      },
      queuedJobs,
      workforce: input.workforce,
      recentFailedCount: failedJobs.length,
      recoveredStaleCount: input.recoveredStaleCount,
      providerUsed: 'safety-backoff-fallback',
      nowMs,
    });
  };

  if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini', input.disabledSlots)) {
    return fallbackSafetyDecision('belum ada slot kunci Gemini yang aktif');
  }

  const telemetryPayload = {
    queue: {
      queuedCount: queuedJobs.length,
      runningCount: runningJobs.length,
      failedCount: failedJobs.length,
      recoveredStaleCount: input.recoveredStaleCount,
      previousPacingMode: input.control.pacingMode || 'normal',
      topQueuedItems: queuedJobs.slice(0, 6).map((j) => ({
        chapterId: j.chapterId,
        title: j.title,
        taskType: j.taskType,
        scoreBefore: j.scoreBefore ?? null,
        attempts: j.attempts,
        maxAttempts: j.maxAttempts,
        priority: j.priority,
      })),
    },
    chapters: {
      totalChapters: input.posts.length,
      perfect100Count: below100Scan.perfectCount,
      below100Count: below100Scan.below100Count,
      unauditedCount: below100Scan.unauditedCount,
    },
    editorial: {
      recentRevisionsOrFallbacks: recentRevisionsCount,
      recentErrors,
    },
    smartKeyPool: {
      hadirCount: input.workforce.hadirCount,
      cooldownCount: input.workforce.cooldownCount,
      offlineCount: input.workforce.offlineCount,
      totalConfigured: input.workforce.totalConfigured,
    },
  };

  const systemInstruction =
    'Anda adalah Pengatur Ritme Kerja Adaptif untuk Kepala Agen AI CMS (Simonmurd AI CMS). ' +
    'Evaluasi beban antrean latar belakang, skor bab < 100/100, tingkat error/revisi, dan kesehatan Smart Key Pool. ' +
    'Pilih mode ritme paling aman & hemat kuota: ' +
    '"dipercepat" (hanya jika >=2 kunci hadir, 0 cooldown, 0 gagal, dan antrean >= 3; batch 1-2, jeda 180-360 detik), ' +
    '"normal" (kondisi stabil; batch 1, jeda 300-600 detik), ' +
    '"hati_hati" (ada cooldown, error terbaru, stale recovery, atau revisi tinggi; batch 1, jeda 900-1800 detik), ' +
    '"jeda_sementara" (tidak ada kunci hadir atau seluruh kunci tertekan rate-limit; batch 0, jeda 1200-3600 detik). ' +
    'Pilih priorityChapterId hanya dari topQueuedItems dan priorityDivision paling tepat. ' +
    'Tulis reason singkat (1-2 kalimat bahasa Indonesia profesional, berbasis angka nyata). ' +
    'Kembalikan HANYA JSON sesuai skema.';

  const userPrompt = `Data kondisi nyata server saat ini:\n${JSON.stringify(telemetryPayload, null, 2)}`;

  try {
    const modelsToTry = [GEMINI_PACING_PRIMARY_MODEL, GEMINI_PACING_FALLBACK_MODEL];
    let lastErrorMessage = 'Respons Gemini tidak dapat dibaca.';

    for (const modelName of modelsToTry) {
      try {
        const execResult = await sharedAiKeyPool.executeWithRotation({
          provider: 'gemini',
          disabledSlots: input.disabledSlots,
          runner: async ({ apiKey }) => {
            const ai = new GoogleGenAI({
              apiKey,
              httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
            });
            const interaction = await ai.interactions.create({
              model: modelName,
              input: userPrompt,
              system_instruction: systemInstruction,
              store: false,
              generation_config: {
                thinking_level: 'low',
              },
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: PACING_RESPONSE_SCHEMA,
              },
            });
            const rawText = interaction.output_text || '';
            if (!rawText.trim()) {
              throw new Error(`Model ${modelName} mengembalikan output kosong.`);
            }
            return parseGeminiPacingJson(rawText);
          },
        });

        return clampAdaptivePacingDecision({
          proposal: execResult.result,
          queuedJobs,
          workforce: input.workforce,
          recentFailedCount: failedJobs.length,
          recoveredStaleCount: input.recoveredStaleCount,
          providerUsed: `${modelName} (${execResult.slotId})`,
          nowMs,
        });
      } catch (modelErr: unknown) {
        lastErrorMessage =
          modelErr instanceof Error ? modelErr.message : String(modelErr || 'Gagal memanggil Gemini API');
      }
    }

    return fallbackSafetyDecision(lastErrorMessage);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err || 'Error tak terduga');
    return fallbackSafetyDecision(msg);
  }
}
