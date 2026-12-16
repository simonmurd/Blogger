import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AgentDelegationLog,
  AgentQueueControlState,
  AgentQueueJob,
  AgentQueueTaskType,
  ErlanggaCmsPost,
} from '../src/types/erlanggaCms.ts';
import {
  buildProBloggerAuditReport,
  evaluateFiveGateQc,
  scanChaptersBelow100,
} from '../src/utils/cmsQaAudit.ts';
import { runMultiAgentOrchestration } from './agentOrchestrator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_QUEUE_STATE_FILE = path.resolve(
  __dirname,
  '..',
  '.cache',
  'agent-queue-state.json'
);

export interface PersistedAgentQueueStore {
  version: 1;
  control: AgentQueueControlState;
  jobs: AgentQueueJob[];
  chapterSnapshots: Record<string, ErlanggaCmsPost>;
  pendingFirestoreSyncChapterIds: string[];
  recentBackgroundLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>>;
  disabledKeySlots: string[];
  allowCrossProviderFailover: boolean;
  updatedAtIso: string;
}

export interface BatchProcessResult {
  executed: boolean;
  skippedReason?: string;
  recoveredStaleCount: number;
  processedJobs: AgentQueueJob[];
  updatedPosts: ErlanggaCmsPost[];
  newLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>>;
  control: AgentQueueControlState;
  remainingQueuedCount: number;
  summary: string;
}

function createDefaultStore(): PersistedAgentQueueStore {
  return {
    version: 1,
    control: {
      id: 'queue-control-default',
      isPaused: false,
      staleThresholdMinutes: 4,
      batchSize: 1,
      totalCompletedCount: 0,
      updatedAtIso: new Date().toISOString(),
    },
    jobs: [],
    chapterSnapshots: {},
    pendingFirestoreSyncChapterIds: [],
    recentBackgroundLogs: [],
    disabledKeySlots: [],
    allowCrossProviderFailover: true,
    updatedAtIso: new Date().toISOString(),
  };
}

function sanitizeJobId(raw: string): string {
  const clean = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 118);
  return clean || `qjob-${Date.now()}`;
}

export function sortQueueJobs(jobs: AgentQueueJob[]): AgentQueueJob[] {
  const statusRank = (s: AgentQueueJob['status']) =>
    s === 'running' ? 0 : s === 'queued' ? 1 : s === 'paused' ? 2 : s === 'failed' ? 3 : 4;
  return [...jobs].sort((a, b) => {
    const r = statusRank(a.status) - statusRank(b.status);
    if (r !== 0) return r;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return String(a.createdAtIso || '').localeCompare(String(b.createdAtIso || ''));
  });
}

export function recoverStaleRunningJobsInStore(
  store: PersistedAgentQueueStore,
  nowMs = Date.now()
): { recoveredCount: number; failedStaleCount: number; recoveryLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>> } {
  const thresholdMs = Math.max(1, store.control.staleThresholdMinutes || 4) * 60_000;
  let recoveredCount = 0;
  let failedStaleCount = 0;
  const recoveryLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>> = [];
  const nowIso = new Date(nowMs).toISOString();

  for (const job of store.jobs) {
    if (job.status !== 'running') continue;
    const lastBeatRaw = job.heartbeatAt || job.startedAt || job.updatedAtIso;
    const lastBeatMs = lastBeatRaw ? Date.parse(lastBeatRaw) : 0;
    const isStale = !Number.isFinite(lastBeatMs) || lastBeatMs <= 0 || nowMs - lastBeatMs >= thresholdMs;
    if (!isStale) continue;

    if (job.attempts < job.maxAttempts) {
      job.status = 'queued';
      job.heartbeatAt = undefined;
      job.lastError = `Dipulihkan otomatis dari status running macet (> ${store.control.staleThresholdMinutes || 4} menit tanpa heartbeat).`;
      job.updatedAtIso = nowIso;
      recoveredCount += 1;
      recoveryLogs.push({
        id: `log-stale-${Date.now()}-${recoveredCount}`,
        runId: `stale-recovery-${Date.now()}`,
        command: 'Stale-Job Recovery Antrean Latar Belakang',
        agentRole: 'orchestrator',
        provider: 'system',
        keySlotId: 'STALE_RECOVERY',
        chapterId: job.chapterId,
        chapterTitle: job.title,
        status: 'failover',
        detail: `Item antrean "${job.title}" terdeteksi macet di status running tanpa heartbeat > ${store.control.staleThresholdMinutes || 4} menit, dikembalikan ke status queued (percobaan ${job.attempts}/${job.maxAttempts}).`,
        timestampIso: nowIso,
      });
    } else {
      job.status = 'failed';
      job.heartbeatAt = undefined;
      job.lastError = `Melebihi batas percobaan (${job.attempts}/${job.maxAttempts}) setelah terputus tanpa heartbeat.`;
      job.updatedAtIso = nowIso;
      failedStaleCount += 1;
      recoveryLogs.push({
        id: `log-stalefail-${Date.now()}-${failedStaleCount}`,
        runId: `stale-recovery-${Date.now()}`,
        command: 'Stale-Job Recovery Antrean Latar Belakang',
        agentRole: 'orchestrator',
        provider: 'system',
        keySlotId: 'STALE_RECOVERY',
        chapterId: job.chapterId,
        chapterTitle: job.title,
        status: 'error',
        detail: `Item antrean "${job.title}" ditandai gagal karena terputus tanpa heartbeat dan sudah mencapai batas ${job.maxAttempts} percobaan.`,
        timestampIso: nowIso,
      });
    }
  }

  if (recoveryLogs.length > 0) {
    store.recentBackgroundLogs = [...recoveryLogs, ...store.recentBackgroundLogs].slice(0, 80);
    store.updatedAtIso = nowIso;
  }

  return { recoveredCount, failedStaleCount, recoveryLogs };
}

export class BackgroundAgentQueueEngine {
  private readonly filePath: string;
  private isProcessingBatch = false;

  constructor(filePath = DEFAULT_QUEUE_STATE_FILE) {
    this.filePath = filePath;
  }

  loadStore(): PersistedAgentQueueStore {
    try {
      if (!fs.existsSync(this.filePath)) {
        return createDefaultStore();
      }
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedAgentQueueStore>;
      const base = createDefaultStore();
      return {
        version: 1,
        control: { ...base.control, ...(parsed.control || {}) },
        jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
        chapterSnapshots:
          parsed.chapterSnapshots && typeof parsed.chapterSnapshots === 'object'
            ? parsed.chapterSnapshots
            : {},
        pendingFirestoreSyncChapterIds: Array.isArray(parsed.pendingFirestoreSyncChapterIds)
          ? parsed.pendingFirestoreSyncChapterIds
          : [],
        recentBackgroundLogs: Array.isArray(parsed.recentBackgroundLogs)
          ? parsed.recentBackgroundLogs.slice(0, 80)
          : [],
        disabledKeySlots: Array.isArray(parsed.disabledKeySlots)
          ? parsed.disabledKeySlots.map(String)
          : [],
        allowCrossProviderFailover: parsed.allowCrossProviderFailover !== false,
        updatedAtIso: String(parsed.updatedAtIso || new Date().toISOString()),
      };
    } catch {
      return createDefaultStore();
    }
  }

  saveStore(store: PersistedAgentQueueStore): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    store.jobs = sortQueueJobs(store.jobs).slice(0, 120);
    store.updatedAtIso = new Date().toISOString();
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  getStateSnapshot(): {
    control: AgentQueueControlState;
    jobs: AgentQueueJob[];
    isProcessingBatch: boolean;
    recoveredStaleCount: number;
    pendingChapters: ErlanggaCmsPost[];
    recentBackgroundLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>>;
  } {
    const store = this.loadStore();
    const recovery = recoverStaleRunningJobsInStore(store);
    if (recovery.recoveredCount > 0 || recovery.failedStaleCount > 0) {
      this.saveStore(store);
    }
    const pendingChapters = store.pendingFirestoreSyncChapterIds
      .map((id) => store.chapterSnapshots[id])
      .filter((p): p is ErlanggaCmsPost => Boolean(p));

    return {
      control: store.control,
      jobs: sortQueueJobs(store.jobs),
      isProcessingBatch: this.isProcessingBatch,
      recoveredStaleCount: recovery.recoveredCount,
      pendingChapters,
      recentBackgroundLogs: store.recentBackgroundLogs.slice(0, 40),
    };
  }

  syncFromClient(params: {
    posts?: ErlanggaCmsPost[];
    jobs?: AgentQueueJob[];
    control?: Partial<AgentQueueControlState>;
    disabledKeySlots?: string[];
    allowCrossProviderFailover?: boolean;
  }): ReturnType<BackgroundAgentQueueEngine['getStateSnapshot']> {
    const store = this.loadStore();
    const pendingSet = new Set(store.pendingFirestoreSyncChapterIds);

    if (Array.isArray(params.posts)) {
      for (const post of params.posts.slice(0, 120)) {
        if (!post || !post.id) continue;
        // Preserve newer server background-updated chapters until client acknowledges Firestore sync
        if (!pendingSet.has(post.id)) {
          store.chapterSnapshots[post.id] = post;
        }
      }
    }

    if (Array.isArray(params.jobs)) {
      const serverJobMap = new Map(store.jobs.map((j) => [j.id, j]));
      const mergedMap = new Map<string, AgentQueueJob>();

      for (const clientJob of params.jobs.slice(0, 120)) {
        if (!clientJob || !clientJob.id) continue;
        const existingServer = serverJobMap.get(clientJob.id);
        if (existingServer) {
          const serverTime = Date.parse(existingServer.updatedAtIso || '') || 0;
          const clientTime = Date.parse(clientJob.updatedAtIso || '') || 0;
          mergedMap.set(
            clientJob.id,
            existingServer.status === 'running' || serverTime > clientTime
              ? existingServer
              : clientJob
          );
        } else {
          mergedMap.set(clientJob.id, clientJob);
        }
      }

      // Keep any server-side running/completed jobs not yet echoed in client snapshot
      for (const [id, srvJob] of serverJobMap.entries()) {
        if (!mergedMap.has(id) && (srvJob.status === 'running' || pendingSet.has(srvJob.chapterId))) {
          mergedMap.set(id, srvJob);
        }
      }

      store.jobs = sortQueueJobs(Array.from(mergedMap.values()));
    }

    if (params.control) {
      store.control = {
        ...store.control,
        ...params.control,
        updatedAtIso: new Date().toISOString(),
      };
    }

    if (Array.isArray(params.disabledKeySlots)) {
      store.disabledKeySlots = params.disabledKeySlots.map(String).slice(0, 40);
    }
    if (typeof params.allowCrossProviderFailover === 'boolean') {
      store.allowCrossProviderFailover = params.allowCrossProviderFailover;
    }

    recoverStaleRunningJobsInStore(store);
    this.saveStore(store);
    return this.getStateSnapshot();
  }

  enqueueJobs(params: {
    jobs: Array<{
      id?: string;
      chapterId: string;
      catalogId?: string;
      title: string;
      nomorBab?: string;
      mapel?: string;
      taskType: AgentQueueTaskType;
      instruction: string;
      priority?: number;
      maxAttempts?: number;
      scoreBefore?: number;
    }>;
    posts?: ErlanggaCmsPost[];
    disabledKeySlots?: string[];
    allowCrossProviderFailover?: boolean;
  }): { addedOrUpdated: AgentQueueJob[]; allJobs: AgentQueueJob[]; control: AgentQueueControlState } {
    const store = this.loadStore();
    const nowIso = new Date().toISOString();

    if (Array.isArray(params.posts)) {
      const pendingSet = new Set(store.pendingFirestoreSyncChapterIds);
      for (const p of params.posts.slice(0, 120)) {
        if (p && p.id && !pendingSet.has(p.id)) {
          store.chapterSnapshots[p.id] = p;
        }
      }
    }
    if (Array.isArray(params.disabledKeySlots)) {
      store.disabledKeySlots = params.disabledKeySlots.map(String).slice(0, 40);
    }
    if (typeof params.allowCrossProviderFailover === 'boolean') {
      store.allowCrossProviderFailover = params.allowCrossProviderFailover;
    }

    const addedOrUpdated: AgentQueueJob[] = [];
    for (const item of params.jobs.slice(0, 60)) {
      const existingActive = store.jobs.find(
        (j) =>
          j.chapterId === item.chapterId &&
          (j.status === 'queued' || j.status === 'running' || j.status === 'paused')
      );
      if (existingActive) {
        if (existingActive.status !== 'running') {
          existingActive.instruction = item.instruction.slice(0, 1500);
          existingActive.taskType = item.taskType;
          existingActive.priority = item.priority ?? existingActive.priority;
          existingActive.status = store.control.isPaused ? 'paused' : 'queued';
          existingActive.updatedAtIso = nowIso;
        }
        addedOrUpdated.push(existingActive);
        continue;
      }

      const job: AgentQueueJob = {
        id: sanitizeJobId(item.id || `qjob-${item.chapterId}-${Date.now().toString(36)}`),
        chapterId: String(item.chapterId).slice(0, 128),
        catalogId: item.catalogId ? String(item.catalogId).slice(0, 128) : undefined,
        title: String(item.title || item.chapterId).slice(0, 300),
        nomorBab: item.nomorBab ? String(item.nomorBab).slice(0, 64) : undefined,
        mapel: item.mapel ? String(item.mapel).slice(0, 200) : undefined,
        taskType: item.taskType || 'upgrade_100',
        instruction: String(item.instruction || 'Tingkatkan bab hingga skor 100/100').slice(0, 1500),
        priority: Math.max(1, Math.min(10000, Number(item.priority ?? 100))),
        attempts: 0,
        maxAttempts: Math.max(1, Math.min(10, Math.trunc(Number(item.maxAttempts ?? 4)))),
        status: store.control.isPaused ? 'paused' : 'queued',
        scoreBefore: typeof item.scoreBefore === 'number' ? item.scoreBefore : undefined,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      store.jobs.push(job);
      addedOrUpdated.push(job);
    }

    this.saveStore(store);
    return {
      addedOrUpdated,
      allJobs: sortQueueJobs(store.jobs),
      control: store.control,
    };
  }

  setPaused(isPaused: boolean): { control: AgentQueueControlState; jobs: AgentQueueJob[] } {
    const store = this.loadStore();
    const nowIso = new Date().toISOString();
    store.control.isPaused = isPaused;
    store.control.updatedAtIso = nowIso;

    for (const job of store.jobs) {
      if (isPaused && job.status === 'queued') {
        job.status = 'paused';
        job.updatedAtIso = nowIso;
      } else if (!isPaused && job.status === 'paused') {
        job.status = 'queued';
        job.updatedAtIso = nowIso;
      }
    }

    this.saveStore(store);
    return { control: store.control, jobs: sortQueueJobs(store.jobs) };
  }

  removeJob(jobId: string): { jobs: AgentQueueJob[] } {
    const store = this.loadStore();
    store.jobs = store.jobs.filter((j) => j.id !== jobId);
    this.saveStore(store);
    return { jobs: sortQueueJobs(store.jobs) };
  }

  clearCompletedAndFailed(): { removedIds: string[]; jobs: AgentQueueJob[] } {
    const store = this.loadStore();
    const removedIds = store.jobs
      .filter((j) => j.status === 'completed' || j.status === 'failed')
      .map((j) => j.id);
    store.jobs = store.jobs.filter((j) => j.status !== 'completed' && j.status !== 'failed');
    this.saveStore(store);
    return { removedIds, jobs: sortQueueJobs(store.jobs) };
  }

  acknowledgeFirestoreSync(chapterIds: string[]): void {
    if (!Array.isArray(chapterIds) || chapterIds.length === 0) return;
    const ackSet = new Set(chapterIds.map(String));
    const store = this.loadStore();
    store.pendingFirestoreSyncChapterIds = store.pendingFirestoreSyncChapterIds.filter(
      (id) => !ackSet.has(id)
    );
    this.saveStore(store);
  }

  async processNextBatch(params: {
    triggerSource: string;
    batchSize?: number;
    svgSystemInstruction: string;
    scopeSvgDefsIds: (svg: string) => string;
    latestPosts?: ErlanggaCmsPost[];
    disabledKeySlots?: string[];
    allowCrossProviderFailover?: boolean;
  }): Promise<BatchProcessResult> {
    if (this.isProcessingBatch) {
      const snap = this.getStateSnapshot();
      return {
        executed: false,
        skippedReason: 'Batch lain sedang diproses di server. Tunggu hingga putaran aktif selesai.',
        recoveredStaleCount: 0,
        processedJobs: [],
        updatedPosts: [],
        newLogs: [],
        control: snap.control,
        remainingQueuedCount: snap.jobs.filter((j) => j.status === 'queued').length,
        summary: 'Batch dilewati karena pekerja latar belakang sedang aktif.',
      };
    }

    this.isProcessingBatch = true;
    try {
      const store = this.loadStore();

      if (Array.isArray(params.latestPosts)) {
        const pendingSet = new Set(store.pendingFirestoreSyncChapterIds);
        for (const p of params.latestPosts.slice(0, 120)) {
          if (p && p.id && !pendingSet.has(p.id)) {
            store.chapterSnapshots[p.id] = p;
          }
        }
      }
      if (Array.isArray(params.disabledKeySlots)) {
        store.disabledKeySlots = params.disabledKeySlots.map(String).slice(0, 40);
      }
      if (typeof params.allowCrossProviderFailover === 'boolean') {
        store.allowCrossProviderFailover = params.allowCrossProviderFailover;
      }

      // 1. Automatic stale-job recovery before selecting next job
      const recovery = recoverStaleRunningJobsInStore(store);

      // 2. Respect pause state
      if (store.control.isPaused) {
        this.saveStore(store);
        return {
          executed: false,
          skippedReason: 'Antrean latar belakang sedang dijeda (paused). Tekan "Lanjutkan Antrean" untuk mengaktifkan kembali.',
          recoveredStaleCount: recovery.recoveredCount,
          processedJobs: [],
          updatedPosts: [],
          newLogs: recovery.recoveryLogs,
          control: store.control,
          remainingQueuedCount: store.jobs.filter((j) => j.status === 'queued' || j.status === 'paused').length,
          summary: 'Antrean sedang dijeda (paused).',
        };
      }

      const maxBatch = Math.max(
        1,
        Math.min(3, Math.trunc(Number(params.batchSize ?? store.control.batchSize ?? 1)))
      );

      // If no queued jobs exist, auto-seed 1 lowest-score chapter if snapshots exist and cron triggered? No: stay explicit unless queued jobs exist!
      const queuedCandidates = sortQueueJobs(store.jobs).filter((j) => j.status === 'queued');
      if (queuedCandidates.length === 0) {
        const nowIso = new Date().toISOString();
        store.control.lastBatchAt = nowIso;
        store.control.lastTriggerSource = params.triggerSource.slice(0, 120);
        store.control.lastBatchSummary =
          recovery.recoveredCount > 0
            ? `${recovery.recoveredCount} tugas macet dipulihkan, tidak ada item baru tersisa.`
            : 'Tidak ada item berstatus queued yang perlu diproses.';
        this.saveStore(store);
        return {
          executed: false,
          skippedReason: 'Antrean kosong (tidak ada item berstatus queued).',
          recoveredStaleCount: recovery.recoveredCount,
          processedJobs: [],
          updatedPosts: [],
          newLogs: recovery.recoveryLogs,
          control: store.control,
          remainingQueuedCount: 0,
          summary: store.control.lastBatchSummary,
        };
      }

      const targetJobs = queuedCandidates.slice(0, maxBatch);
      const processedJobs: AgentQueueJob[] = [];
      const updatedPosts: ErlanggaCmsPost[] = [];
      const newLogs: Array<Omit<AgentDelegationLog, 'ownerUid'>> = [...recovery.recoveryLogs];
      const disabledSet = new Set(store.disabledKeySlots || []);

      for (const job of targetJobs) {
        const liveJob = store.jobs.find((j) => j.id === job.id);
        if (!liveJob) continue;

        const startedIso = new Date().toISOString();
        liveJob.status = 'running';
        liveJob.attempts = (liveJob.attempts || 0) + 1;
        liveJob.startedAt = startedIso;
        liveJob.heartbeatAt = startedIso;
        liveJob.lastError = undefined;
        liveJob.updatedAtIso = startedIso;
        this.saveStore(store);

        // Heartbeat updater every 20 seconds while executing long AI pipeline
        const heartbeatTimer = setInterval(() => {
          try {
            const latest = this.loadStore();
            const runningTarget = latest.jobs.find((j) => j.id === liveJob.id && j.status === 'running');
            if (runningTarget) {
              const beat = new Date().toISOString();
              runningTarget.heartbeatAt = beat;
              runningTarget.updatedAtIso = beat;
              this.saveStore(latest);
            }
          } catch {
            // Non-fatal heartbeat write skip
          }
        }, 20_000);

        let updatedPostForJob: ErlanggaCmsPost | null = null;
        let lastProviderUsed = '';

        try {
          const allKnownPosts = Object.values(store.chapterSnapshots);
          const scanMode =
            liveJob.taskType === 'audit_below_100'
              ? 'audit_below_100'
              : liveJob.taskType === 'generate_fase_f'
              ? undefined
              : 'apply_suggestion';

          await runMultiAgentOrchestration({
            command: liveJob.instruction,
            posts: allKnownPosts,
            activePostId: liveJob.chapterId,
            autoPilot: false,
            targetChapterIds:
              liveJob.taskType === 'generate_fase_f' ? undefined : [liveJob.chapterId],
            scanMode,
            disabledSlots: disabledSet,
            allowCrossProviderFailover: store.allowCrossProviderFailover,
            svgSystemInstruction: params.svgSystemInstruction,
            scopeSvgDefsIds: params.scopeSvgDefsIds,
            emit: (evt) => {
              if (evt.type === 'log' && evt.log) {
                if (evt.log.status !== 'running') {
                  newLogs.push(evt.log);
                }
                if (evt.log.keySlotId && evt.log.keySlotId !== 'WORKFORCE_POOL') {
                  lastProviderUsed = `${evt.log.provider.toUpperCase()} (${evt.log.keySlotId})`;
                }
              } else if (evt.type === 'post_updated' && evt.post) {
                updatedPostForJob = evt.post;
                if (evt.sourceModel) {
                  lastProviderUsed = evt.sourceModel;
                }
              }
            },
          });

          const doneIso = new Date().toISOString();
          if (updatedPostForJob) {
            const finalizedPost = updatedPostForJob as ErlanggaCmsPost;
            store.chapterSnapshots[finalizedPost.id] = finalizedPost;
            if (!store.pendingFirestoreSyncChapterIds.includes(finalizedPost.id)) {
              store.pendingFirestoreSyncChapterIds.push(finalizedPost.id);
            }
            updatedPosts.push(finalizedPost);

            const proScore = buildProBloggerAuditReport(finalizedPost).publicationScore;
            const fiveScore = evaluateFiveGateQc(finalizedPost).totalScore;
            const finalScore = Math.min(proScore, fiveScore);
            liveJob.scoreAfter = finalScore;
            liveJob.providerUsed = (lastProviderUsed || 'SMART_POOL').slice(0, 120);
            liveJob.heartbeatAt = doneIso;
            liveJob.updatedAtIso = doneIso;

            if (
              liveJob.taskType === 'upgrade_100' &&
              finalScore < 100 &&
              liveJob.attempts < liveJob.maxAttempts
            ) {
              // Keep progressing in next batch until 100/100 or maxAttempts
              liveJob.status = store.control.isPaused ? 'paused' : 'queued';
              liveJob.priority = Math.min(9999, liveJob.priority + 10);
              liveJob.lastResultSummary = `Skor naik ${liveJob.scoreBefore ?? '-'} → ${finalScore}/100 (percobaan ${liveJob.attempts}/${liveJob.maxAttempts}). Dijadwalkan ulang ke batch berikutnya menuju 100/100.`;
            } else {
              liveJob.status = 'completed';
              liveJob.completedAt = doneIso;
              liveJob.lastResultSummary = `Selesai: Skor ${liveJob.scoreBefore ?? '-'} → ${finalScore}/100 via ${liveJob.providerUsed}.`;
              store.control.totalCompletedCount = (store.control.totalCompletedCount || 0) + 1;
            }
          } else {
            // Audit-only or no chapter mutation occurred cleanly
            liveJob.status = 'completed';
            liveJob.completedAt = doneIso;
            liveJob.heartbeatAt = doneIso;
            liveJob.updatedAtIso = doneIso;
            liveJob.providerUsed = (lastProviderUsed || 'SMART_POOL').slice(0, 120);
            liveJob.lastResultSummary = 'Batch selesai diproses oleh Kepala Agen.';
            store.control.totalCompletedCount = (store.control.totalCompletedCount || 0) + 1;
          }
        } catch (err: unknown) {
          const failIso = new Date().toISOString();
          const errMsg = err instanceof Error ? err.message : 'Gagal memproses batch antrean.';
          liveJob.lastError = errMsg.slice(0, 500);
          liveJob.heartbeatAt = failIso;
          liveJob.updatedAtIso = failIso;
          if (liveJob.attempts < liveJob.maxAttempts) {
            liveJob.status = 'queued';
            liveJob.priority = Math.min(9999, liveJob.priority + 15);
          } else {
            liveJob.status = 'failed';
          }
          newLogs.push({
            id: `log-qerr-${Date.now()}`,
            runId: `queue-batch-${Date.now()}`,
            command: liveJob.instruction,
            agentRole: 'orchestrator',
            provider: 'system',
            keySlotId: 'QUEUE_WORKER',
            chapterId: liveJob.chapterId,
            chapterTitle: liveJob.title,
            status: 'error',
            detail: `Batch antrean gagal (${liveJob.attempts}/${liveJob.maxAttempts}): ${errMsg.slice(0, 240)}`,
            timestampIso: failIso,
          });
        } finally {
          clearInterval(heartbeatTimer);
        }

        processedJobs.push({ ...liveJob });
        this.saveStore(store);
      }

      const nowIso = new Date().toISOString();
      const remainingQueuedCount = store.jobs.filter((j) => j.status === 'queued').length;
      const summary =
        `Batch (${params.triggerSource}) selesai: ${processedJobs.length} tugas diproses` +
        (recovery.recoveredCount > 0 ? `, ${recovery.recoveredCount} tugas macet dipulihkan` : '') +
        `, tersisa ${remainingQueuedCount} item queued.`;

      store.control.lastBatchAt = nowIso;
      store.control.lastTriggerSource = params.triggerSource.slice(0, 120);
      store.control.lastBatchSummary = summary.slice(0, 1000);
      store.control.updatedAtIso = nowIso;
      store.recentBackgroundLogs = [...newLogs, ...store.recentBackgroundLogs].slice(0, 80);
      this.saveStore(store);

      return {
        executed: true,
        recoveredStaleCount: recovery.recoveredCount,
        processedJobs,
        updatedPosts,
        newLogs,
        control: store.control,
        remainingQueuedCount,
        summary,
      };
    } finally {
      this.isProcessingBatch = false;
    }
  }
}

export function buildBelow100QueuePayloads(posts: ErlanggaCmsPost[]) {
  const scan = scanChaptersBelow100(posts, 1);
  return scan.suggestions.map((s, idx) => ({
    id: sanitizeJobId(`qjob-${s.chapterId}`),
    chapterId: s.chapterId,
    title: `${s.nomorBab} · ${s.judulBab}`,
    nomorBab: s.nomorBab,
    mapel: s.mapel,
    taskType: 'upgrade_100' as AgentQueueTaskType,
    instruction: s.suggestedInstruction,
    priority: Math.max(1, s.currentScore * 10 + idx),
    maxAttempts: 4,
    scoreBefore: s.currentScore,
  }));
}

export const sharedBackgroundQueueEngine = new BackgroundAgentQueueEngine();
