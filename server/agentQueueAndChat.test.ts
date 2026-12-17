import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import {
  BackgroundAgentQueueEngine,
  buildKkaFaseFQueuePayloads,
  recoverStaleRunningJobsInStore,
  type PersistedAgentQueueStore,
} from './agentQueueEngine.ts';
import { clampAdaptivePacingDecision } from './adaptivePacingController.ts';
import {
  classifyDeterministicChatIntent,
  isDiagnosticProblemQuery,
  runKepalaAgenConversation,
} from './agentChatRouter.ts';
import {
  EditorialDivisionTracker,
  MAX_EDITORIAL_REVISION_CYCLES,
  evaluateAuditRevisionVerdict,
} from './editorialHandoffTracker.ts';
import { timingSafeSecretEquals } from './ownerRouteAuth.ts';
import type { ErlanggaCmsPost, WorkforceRosterSnapshot } from '../src/types/erlanggaCms.ts';

function makeSampleIncompletePost(
  id = 'bab-9-b3',
  nomorBab = 'Bab 9',
  judulBab = 'Monitoring Jaringan'
): ErlanggaCmsPost {
  return {
    id,
    blogger_post_id: '',
    blogger_url: '',
    status: 'draft',
    updated_at: '2026-12-15T10:00:00.000Z',
    meta: {
      judul_bab: judulBab,
      nomor_bab: nomorBab,
      mapel: 'Administrasi Sistem Jaringan (Buku 3 Fase F)',
      kd_pengetahuan: '3.9 Memahami sistem monitoring jaringan',
      kd_keterampilan: '4.9 Mengonfigurasi monitoring jaringan',
      labels: ['TJKT', 'Buku 3', 'Fase F'],
      seo_description: 'Ringkasan monitoring jaringan dengan SNMP dan Zabbix.',
    },
    pendahuluan: {
      teks_pengantar: 'Monitoring jaringan menjaga ketersediaan layanan server.',
      pertanyaan_pemantik: 'Bagaimana administrator mendeteksi gangguan server sebelum pengguna mengeluh?',
    },
    sub_bab: [
      {
        kode_sub: 'A',
        judul_sub: 'Konsep Dasar SNMP',
        uraian_html: '<p>Penjelasan singkat tentang SNMP dan pemantauan jaringan.</p>',
        info_tik: 'SNMP v3 menambahkan autentikasi dan enkripsi.',
        arti_kata: [{ istilah: 'MIB', definisi: 'Management Information Base' }],
        contoh_soal: {
          soal: 'Sebutkan port standar SNMP agent.',
          penyelesaian: 'UDP port 161 digunakan untuk SNMP polling.',
        },
        zona_aktivitas: {
          uji_pengetahuan: ['Jelaskan perbedaan SNMP v2c dan v3.'],
          praktikum: ['Uji snmpwalk ke router lokal.'],
          eksperimen: ['Pantau trafik interface selama 5 menit.'],
        },
      },
    ],
    visual_assets: [],
    rangkuman: ['SNMP membantu pemantauan perangkat.'],
    ulangan_akhir: {
      pilihan_ganda: [
        {
          nomor: 1,
          pertanyaan: 'Apa fungsi SNMP?',
          opsi: ['Monitoring', 'Routing', 'Switching', 'DNS', 'DHCP'],
          kunci: 'A',
          pembahasan: 'SNMP memantau perangkat jaringan.',
        },
      ],
      esai: [
        {
          nomor: 1,
          pertanyaan: 'Jelaskan MIB.',
          kunci_jawaban: 'Basis data objek SNMP.',
        },
      ],
      praktik: 'Pasang snmpd di Linux.',
    },
    catatan_audit_ai: [],
    last_audit_score: 64,
  };
}

test('classifyDeterministicChatIntent separates analysis questions, diagnostic queries, execution commands, and queue controls', () => {
  const q1 = classifyDeterministicChatIntent('Bab mana saja yang skornya masih di bawah 90 dan kurang SVG?');
  assert.equal(q1.intent, 'chat_analysis');

  const q2 = classifyDeterministicChatIntent('Bagaimana kondisi API key saat ini?');
  assert.equal(q2.intent, 'chat_analysis');

  const diag = classifyDeterministicChatIntent('Diagnosa kenapa Bab 9 Buku 3 skornya belum 100 dan gagal terus');
  assert.equal(diag.intent, 'chat_analysis');
  assert.equal(isDiagnosticProblemQuery('Diagnosa kenapa Bab 9 Buku 3 skornya belum 100 dan gagal terus'), true);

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
    recentHandoffs: [],
    divisionProgress: [],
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

test('evaluateAuditRevisionVerdict enforces bounded revision cap and prevents infinite loops', () => {
  const cycle1 = evaluateAuditRevisionVerdict({
    chapterTitle: 'Bab 9 · Monitoring Jaringan',
    scoreBefore: 64,
    scoreAfter: 82,
    cycle: 1,
    maxCycles: MAX_EDITORIAL_REVISION_CYCLES,
    weakestDivision: 'visual_svg',
    weakestReason: 'Validitas SVG masih 0/20',
  });
  assert.equal(cycle1.status, 'revisi');
  assert.equal(cycle1.shouldContinueRevision, true);
  assert.equal(cycle1.toRole, 'visual_svg');

  const cycle3Cap = evaluateAuditRevisionVerdict({
    chapterTitle: 'Bab 9 · Monitoring Jaringan',
    scoreBefore: 82,
    scoreAfter: 92,
    cycle: 3,
    maxCycles: MAX_EDITORIAL_REVISION_CYCLES,
    weakestDivision: 'materi_seo',
    weakestReason: 'Kedalaman materi masih 1100 kata',
  });
  assert.equal(cycle3Cap.status, 'perlu_tinjauan');
  assert.equal(cycle3Cap.shouldContinueRevision, false);
  assert.equal(cycle3Cap.toRole, 'orchestrator');

  const perfect = evaluateAuditRevisionVerdict({
    chapterTitle: 'Bab 9 · Monitoring Jaringan',
    scoreBefore: 92,
    scoreAfter: 100,
    cycle: 2,
    maxCycles: MAX_EDITORIAL_REVISION_CYCLES,
    weakestDivision: 'qa_auditor',
    weakestReason: 'Tuntas',
  });
  assert.equal(perfect.status, 'selesai');
  assert.equal(perfect.shouldContinueRevision, false);
});

test('EditorialDivisionTracker emits structured handoffs and tracks all 5 divisions', () => {
  const emittedHandoffs: unknown[] = [];
  const emittedProgress: unknown[] = [];
  const tracker = new EditorialDivisionTracker({
    runId: 'run-test-1',
    onHandoff: (h) => emittedHandoffs.push(h),
    onProgress: (d) => emittedProgress.push(d),
  });

  tracker.updateDivision('materi_seo', {
    status: 'bekerja',
    activeChapterTitle: 'Bab 9 · Monitoring',
    activeTask: 'Memperdalam 4 sub-bab',
    progressPercent: 45,
  });
  tracker.recordHandoff({
    fromRole: 'materi_seo',
    toRole: 'visual_svg',
    chapterId: 'bab-9-b3',
    chapterTitle: 'Bab 9 · Monitoring',
    status: 'selesai',
    summary: '4 sub-bab selesai ditulis, diteruskan ke Visual & SVG Lab.',
    metrics: { wordCount: 1850, subBabCount: 4, scoreBefore: 64, scoreAfter: 84 },
    providerUsed: 'GEMINI (GEMINI_KEY_1)',
  });

  assert.equal(emittedHandoffs.length, 1);
  assert.ok(emittedProgress.length >= 2);
  const snapshot = tracker.getSnapshot();
  assert.equal(snapshot.length, 5);
  const materiState = snapshot.find((d) => d.roleId === 'materi_seo');
  assert.equal(materiState?.status, 'selesai');
  assert.equal(materiState?.completedCount, 1);
});

test('runKepalaAgenConversation produces grounded 3-part problem diagnosis and respects division target role', async () => {
  const samplePost = makeSampleIncompletePost();
  const emptyWorkforce: WorkforceRosterSnapshot = {
    hadirCount: 0,
    cooldownCount: 2,
    offlineCount: 1,
    totalConfigured: 3,
    workers: [],
    divisions: [],
    updatedAtIso: '2026-12-15T17:00:00.000Z',
  };

  const diagRes = await runKepalaAgenConversation({
    message: 'Diagnosa kenapa Bab 9 Buku 3 belum 100/100?',
    targetRole: 'all_redaksi',
    history: [],
    posts: [samplePost],
    workforce: emptyWorkforce,
    queueJobs: [],
    queueControl: {
      id: 'ctrl-1',
      isPaused: false,
      staleThresholdMinutes: 4,
      batchSize: 1,
      totalCompletedCount: 0,
    },
    disabledSlots: new Set(),
    allowCrossProviderFailover: true,
  });

  assert.equal(diagRes.intent, 'chat_analysis');
  assert.ok(diagRes.diagnostic);
  assert.ok(diagRes.diagnostic!.facts.length >= 2);
  assert.ok(diagRes.diagnostic!.relatedDivision.length > 3);
  assert.ok(diagRes.diagnostic!.likelyCause.length > 10);
  assert.ok(diagRes.diagnostic!.nextStep.length > 10);
  assert.ok(diagRes.quickActions.length >= 1);

  const divCmdRes = await runKepalaAgenConversation({
    message: 'Perbaiki diagram SVG pada Bab 9 Buku 3 sekarang',
    targetRole: 'visual_svg',
    history: [],
    posts: [samplePost],
    workforce: emptyWorkforce,
    queueJobs: [],
    queueControl: {
      id: 'ctrl-1',
      isPaused: false,
      staleThresholdMinutes: 4,
      batchSize: 1,
      totalCompletedCount: 0,
    },
    disabledSlots: new Set(),
    allowCrossProviderFailover: true,
  });

  assert.equal(divCmdRes.intent, 'execute_command');
  assert.equal(divCmdRes.speakerRole, 'visual_svg');
  assert.equal(divCmdRes.executionPlan?.targetDivision, 'visual_svg');
  assert.ok(divCmdRes.executionPlan?.command.includes('Divisi Visual & SVG Lab'));
});

test('timingSafeSecretEquals matches identical secrets and rejects mismatched or empty values', () => {
  assert.equal(timingSafeSecretEquals('super-secret-123', 'super-secret-123'), true);
  assert.equal(timingSafeSecretEquals('super-secret-124', 'super-secret-123'), false);
  assert.equal(timingSafeSecretEquals('', ''), false);
});

test('clampAdaptivePacingDecision enforces strict mode, batch, delay, and resource health bounds', () => {
  const healthyPool: WorkforceRosterSnapshot = {
    hadirCount: 4,
    cooldownCount: 0,
    offlineCount: 0,
    totalConfigured: 4,
    workers: [],
    divisions: [],
    updatedAtIso: '2026-12-16T10:00:00.000Z',
  };
  const emptyPool: WorkforceRosterSnapshot = {
    hadirCount: 0,
    cooldownCount: 3,
    offlineCount: 1,
    totalConfigured: 4,
    workers: [],
    divisions: [],
    updatedAtIso: '2026-12-16T10:00:00.000Z',
  };
  const queuedJobs = [
    {
      id: 'qjob-bab-1',
      chapterId: 'bab-1',
      title: 'Bab 1',
      taskType: 'upgrade_100' as const,
      instruction: 'Perbaiki',
      priority: 100,
      attempts: 0,
      maxAttempts: 4,
      status: 'queued' as const,
    },
    {
      id: 'qjob-bab-2',
      chapterId: 'bab-2',
      title: 'Bab 2',
      taskType: 'upgrade_100' as const,
      instruction: 'Perbaiki',
      priority: 200,
      attempts: 0,
      maxAttempts: 4,
      status: 'queued' as const,
    },
  ];

  // Extreme proposal gets clamped safely within dipercepat bounds (batch 1..2, delay 180..360)
  const fast = clampAdaptivePacingDecision({
    proposal: {
      mode: 'dipercepat',
      recommendedBatchSize: 99,
      recommendedDelaySeconds: 5,
      priorityChapterId: 'non-existent-id',
      priorityDivision: 'visual_svg',
      reason: 'Pool kunci sehat dan antrean siap diproses.',
    },
    queuedJobs,
    workforce: healthyPool,
    recentFailedCount: 0,
    recoveredStaleCount: 0,
    providerUsed: 'gemini-4-hydrogen (GEMINI_KEY_1)',
    nowMs: Date.parse('2026-12-16T10:00:00.000Z'),
  });
  assert.equal(fast.mode, 'dipercepat');
  assert.equal(fast.recommendedBatchSize, 2);
  assert.equal(fast.recommendedDelaySeconds, 180);
  assert.equal(fast.priorityChapterId, 'bab-1'); // falls back to first queued item
  assert.equal(fast.priorityDivision, 'visual_svg');

  // Zero hadir keys forces jeda_sementara with batchSize 0 regardless of model proposal
  const forcedPause = clampAdaptivePacingDecision({
    proposal: {
      mode: 'dipercepat',
      recommendedBatchSize: 2,
      recommendedDelaySeconds: 180,
      priorityChapterId: 'bab-2',
      priorityDivision: 'materi_seo',
      reason: 'Coba cepat',
    },
    queuedJobs,
    workforce: emptyPool,
    recentFailedCount: 0,
    recoveredStaleCount: 0,
    providerUsed: 'gemini-4-hydrogen (GEMINI_KEY_1)',
    nowMs: Date.parse('2026-12-16T10:00:00.000Z'),
  });
  assert.equal(forcedPause.mode, 'jeda_sementara');
  assert.equal(forcedPause.recommendedBatchSize, 0);
  assert.ok(forcedPause.recommendedDelaySeconds >= 1200);
  assert.equal(forcedPause.priorityChapterId, 'bab-2');
});

test('BackgroundAgentQueueEngine honors adaptive nextAllowedRunAt cooldown and jeda_sementara for cron triggers', async () => {
  const tmpFile = path.join(os.tmpdir(), `sm-queue-pacing-test-${Date.now()}.json`);
  try {
    const engine = new BackgroundAgentQueueEngine(tmpFile);
    engine.enqueueJobs({
      jobs: [
        {
          id: 'qjob-bab-9',
          chapterId: 'bab-9-b3',
          title: 'Bab 9 · Monitoring Jaringan',
          taskType: 'upgrade_100',
          instruction: 'Perbaiki hingga 100/100',
          priority: 640,
          scoreBefore: 64,
        },
      ],
      posts: [makeSampleIncompletePost()],
    });

    // 1. Gemini pacing returns jeda_sementara -> automated cron skips without running AI pipeline
    const pauseResult = await engine.processNextBatch({
      triggerSource: 'google_apps_script_cron',
      svgSystemInstruction: '',
      scopeSvgDefsIds: (s) => s,
      pacingEvaluator: async () => ({
        mode: 'jeda_sementara',
        recommendedBatchSize: 0,
        recommendedDelaySeconds: 1800,
        nextAllowedRunAt: new Date(Date.now() + 1800_000).toISOString(),
        priorityChapterId: 'bab-9-b3',
        priorityDivision: 'orchestrator',
        reason: 'Semua slot sedang cooldown, jeda 30 menit.',
        providerUsed: 'gemini-4-hydrogen (GEMINI_KEY_1)',
        decidedAtIso: new Date().toISOString(),
      }),
    });

    assert.equal(pauseResult.executed, false);
    assert.equal(pauseResult.adaptivePacing?.mode, 'jeda_sementara');
    assert.equal(pauseResult.control.pacingMode, 'jeda_sementara');
    assert.ok(pauseResult.control.nextAllowedRunAt);

    // 2. Subsequent early automated cron tick hits nextAllowedRunAt cooldown guard before calling Gemini
    let evaluatorCalled = false;
    const earlyTickResult = await engine.processNextBatch({
      triggerSource: 'github_actions_cron',
      svgSystemInstruction: '',
      scopeSvgDefsIds: (s) => s,
      pacingEvaluator: async () => {
        evaluatorCalled = true;
        throw new Error('Should not be called during cooldown window');
      },
    });
    assert.equal(earlyTickResult.executed, false);
    assert.equal(evaluatorCalled, false);
    assert.ok((earlyTickResult.nextRecommendedDelaySeconds || 0) > 0);
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
});

test('buildKkaFaseFQueuePayloads generates all 14 missing Buku KKA Fase F - TKJ queue jobs', () => {
  const payloads = buildKkaFaseFQueuePayloads([]);
  assert.equal(payloads.length, 14);
  assert.ok(payloads.every((p) => p.taskType === 'generate_kka'));
  assert.ok(payloads[0].title.includes('Bab 1'));
  assert.ok(payloads[13].title.includes('Bab 14'));
});

