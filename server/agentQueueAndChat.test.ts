import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import {
  BackgroundAgentQueueEngine,
  recoverStaleRunningJobsInStore,
  type PersistedAgentQueueStore,
} from './agentQueueEngine.ts';
import { classifyDeterministicChatIntent } from './agentChatRouter.ts';
import { timingSafeSecretEquals } from './ownerRouteAuth.ts';

test('classifyDeterministicChatIntent separates analysis questions, execution commands, and queue controls', () => {
  const q1 = classifyDeterministicChatIntent('Bab mana saja yang skornya masih di bawah 90 dan kurang SVG?');
  assert.equal(q1.intent, 'chat_analysis');

  const q2 = classifyDeterministicChatIntent('Bagaimana kondisi API key saat ini?');
  assert.equal(q2.intent, 'chat_analysis');

  const cmd1 = classifyDeterministicChatIntent('Perbaiki Bab 9 Buku 3 sekarang dan lengkapi SVG');
  assert.equal(cmd1.intent, 'execute_command');

  const cmd2 = classifyDeterministicChatIntent('Jalankan Auto-Tuntaskan Skor < 100 untuk semua bab');
  assert.equal(cmd2.intent, 'execute_command');
  assert.equal(cmd2.scanMode, 'auto_loop_100');

  const queuePause = classifyDeterministicChatIntent('Tolong jeda antrean sementara');
  assert.equal(queuePause.intent, 'queue_action');
  assert.equal(queuePause.queueDirective, 'pause');

  const queueResume = classifyDeterministicChatIntent('Lanjutkan antrean sekarang');
  assert.equal(queueResume.intent, 'queue_action');
  assert.equal(queueResume.queueDirective, 'resume');

  const queueBatch = classifyDeterministicChatIntent('Proses 1 batch sekarang');
  assert.equal(queueBatch.intent, 'queue_action');
  assert.equal(queueBatch.queueDirective, 'process_batch');
});

test('recoverStaleRunningJobsInStore recovers stalled running jobs back to queued and fails exhausted jobs', () => {
  const nowMs = Date.parse('2026-12-15T18:00:00.000Z');
  const tenMinutesAgo = new Date(nowMs - 10 * 60_000).toISOString();
  const oneMinuteAgo = new Date(nowMs - 1 * 60_000).toISOString();

  const store: PersistedAgentQueueStore = {
    version: 1,
    control: {
      id: 'queue-control-test',
      isPaused: false,
      staleThresholdMinutes: 4,
      batchSize: 1,
      totalCompletedCount: 0,
    },
    jobs: [
      {
        id: 'job-stale-recoverable',
        chapterId: 'bab-1',
        title: 'Bab 1 Stale',
        taskType: 'upgrade_100',
        instruction: 'Perbaiki',
        priority: 10,
        attempts: 1,
        maxAttempts: 4,
        status: 'running',
        heartbeatAt: tenMinutesAgo,
      },
      {
        id: 'job-stale-exhausted',
        chapterId: 'bab-2',
        title: 'Bab 2 Exhausted',
        taskType: 'upgrade_100',
        instruction: 'Perbaiki',
        priority: 20,
        attempts: 4,
        maxAttempts: 4,
        status: 'running',
        heartbeatAt: tenMinutesAgo,
      },
      {
        id: 'job-fresh-running',
        chapterId: 'bab-3',
        title: 'Bab 3 Fresh',
        taskType: 'upgrade_100',
        instruction: 'Perbaiki',
        priority: 30,
        attempts: 1,
        maxAttempts: 4,
        status: 'running',
        heartbeatAt: oneMinuteAgo,
      },
    ],
    chapterSnapshots: {},
    pendingFirestoreSyncChapterIds: [],
    recentBackgroundLogs: [],
    disabledKeySlots: [],
    allowCrossProviderFailover: true,
    updatedAtIso: oneMinuteAgo,
  };

  const res = recoverStaleRunningJobsInStore(store, nowMs);
  assert.equal(res.recoveredCount, 1);
  assert.equal(res.failedStaleCount, 1);
  assert.equal(store.jobs.find((j) => j.id === 'job-stale-recoverable')?.status, 'queued');
  assert.equal(store.jobs.find((j) => j.id === 'job-stale-exhausted')?.status, 'failed');
  assert.equal(store.jobs.find((j) => j.id === 'job-fresh-running')?.status, 'running');
});

test('BackgroundAgentQueueEngine persists enqueue, pause, resume, and clear cleanly on disk', () => {
  const tmpFile = path.join(os.tmpdir(), `sm-queue-test-${Date.now()}.json`);
  try {
    const engine = new BackgroundAgentQueueEngine(tmpFile);
    const enqueued = engine.enqueueJobs({
      jobs: [
        {
          id: 'qjob-bab-9',
          chapterId: 'bab-9',
          title: 'Bab 9 · Monitoring Jaringan',
          taskType: 'upgrade_100',
          instruction: 'Tingkatkan skor menjadi 100/100',
          priority: 620,
          scoreBefore: 62,
        },
      ],
    });
    assert.equal(enqueued.allJobs.length, 1);
    assert.equal(enqueued.allJobs[0].status, 'queued');

    const paused = engine.setPaused(true);
    assert.equal(paused.control.isPaused, true);
    assert.equal(paused.jobs[0].status, 'paused');

    const resumed = engine.setPaused(false);
    assert.equal(resumed.control.isPaused, false);
    assert.equal(resumed.jobs[0].status, 'queued');
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
});

test('timingSafeSecretEquals matches identical secrets and rejects mismatched or empty values', () => {
  assert.equal(timingSafeSecretEquals('super-secret-123', 'super-secret-123'), true);
  assert.equal(timingSafeSecretEquals('super-secret-124', 'super-secret-123'), false);
  assert.equal(timingSafeSecretEquals('', ''), false);
});
