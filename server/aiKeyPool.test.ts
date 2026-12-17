import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AiKeyPoolManager,
  ProviderApiError,
  inferEngineFromKeyPrefix,
  isModelWideHighDemandError,
} from './aiKeyPool.ts';
import { buildFaseFCatalogPlan } from './agentOrchestrator.ts';
import { TJKT_FASE_F_CATALOG, buildStarterPostFromCatalogItem } from '../src/data/tjktFaseFCatalog.ts';

test('AiKeyPoolManager rotates round-robin across configured keys and never leaks raw secrets in status', async () => {
  const pool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AIzaSyFakeSecretOne1111111111',
    GEMINI_KEY_2: 'AIzaSyFakeSecretTwo2222222222',
    GEMINI_KEY_3: 'AIzaSyFakeSecretThree33333333',
    OPENAI_KEY_1: 'sk-proj-fakeopenai111111111111',
  });

  const usedSlots: string[] = [];
  for (let i = 0; i < 4; i++) {
    const res = await pool.executeWithRotation({
      provider: 'gemini',
      runner: async ({ slotId, apiKey }) => {
        assert.ok(apiKey.startsWith('AIzaSyFake'));
        return slotId;
      },
    });
    usedSlots.push(res.slotId);
  }

  assert.deepEqual(usedSlots, [
    'GEMINI_KEY_1',
    'GEMINI_KEY_2',
    'GEMINI_KEY_3',
    'GEMINI_KEY_1',
  ]);

  const snapshot = pool.getStatusSnapshot();
  const serialized = JSON.stringify(snapshot);
  assert.equal(serialized.includes('AIzaSyFakeSecretOne'), false);
  assert.equal(serialized.includes('sk-proj-fakeopenai'), false);

  const gemini1 = snapshot.find((s) => s.slotId === 'GEMINI_KEY_1');
  assert.equal(gemini1?.configuredOnServer, true);
  assert.equal(gemini1?.status, 'active');
  assert.ok(gemini1?.maskedPreview.includes('••••'));
});

test('AiKeyPoolManager auto-failovers on 429 quota limit and skips disabled slots', async () => {
  const pool = new AiKeyPoolManager({
    OPENAI_KEY_1: 'sk-proj-slot-one-secret-value1',
    OPENAI_KEY_2: 'sk-proj-slot-two-secret-value2',
    OPENAI_KEY_3: 'sk-proj-slot-three-secret-va3',
  });

  const failoverMessages: string[] = [];
  const res = await pool.executeWithRotation({
    provider: 'openai',
    disabledSlots: new Set(['OPENAI_KEY_2']),
    onFailover: (trace) => {
      failoverMessages.push(trace.message);
    },
    runner: async ({ slotId }) => {
      assert.notEqual(slotId, 'OPENAI_KEY_2');
      if (slotId === 'OPENAI_KEY_1') {
        throw new ProviderApiError({
          provider: 'openai',
          slotId,
          status: 429,
          message: 'Rate limit exceeded',
          retryable: true,
        });
      }
      return `ok-from-${slotId}`;
    },
  });

  assert.equal(res.slotId, 'OPENAI_KEY_3');
  assert.equal(res.result, 'ok-from-OPENAI_KEY_3');
  assert.equal(failoverMessages.length, 1);

  const snapshot = pool.getStatusSnapshot(new Set(['OPENAI_KEY_2']));
  assert.equal(snapshot.find((s) => s.slotId === 'OPENAI_KEY_1')?.status, 'quota_limited');
  assert.equal(snapshot.find((s) => s.slotId === 'OPENAI_KEY_2')?.status, 'disabled');
  assert.equal(snapshot.find((s) => s.slotId === 'OPENAI_KEY_3')?.status, 'active');
});

test('AiKeyPoolManager marks 401 invalid keys and falls back GEMINI_KEY_1 to GEMINI_API_KEY', async () => {
  const pool = new AiKeyPoolManager({
    GEMINI_API_KEY: 'AIzaFallbackMainGeminiSecret999',
    GEMINI_KEY_2: 'AIzaSecondGeminiKeySecret888888',
  });

  const res = await pool.executeWithRotation({
    provider: 'gemini',
    runner: async ({ slotId, apiKey }) => {
      if (slotId === 'GEMINI_KEY_1') {
        assert.equal(apiKey, 'AIzaFallbackMainGeminiSecret999');
        throw new ProviderApiError({
          provider: 'gemini',
          slotId,
          status: 401,
          message: 'Invalid API key',
          retryable: true,
        });
      }
      return slotId;
    },
  });

  assert.equal(res.slotId, 'GEMINI_KEY_2');
  const snapshot = pool.getStatusSnapshot();
  assert.equal(snapshot.find((s) => s.slotId === 'GEMINI_KEY_1')?.status, 'invalid');
  assert.equal(snapshot.find((s) => s.slotId === 'GEMINI_KEY_2')?.status, 'active');
});

test('AiKeyPoolManager exposes 28 total slots (12 Gemini, 8 OpenAI, 8 Claude) and isolates non-Gemini tokens from Gemini SDK rotation', async () => {
  assert.equal(inferEngineFromKeyPrefix('gsk_1234567890abcdef'), 'groq');
  assert.equal(inferEngineFromKeyPrefix('sk-or-v1-1234567890'), 'openrouter');
  assert.equal(inferEngineFromKeyPrefix('AQ.Ab8RN6123456'), 'gemini');
  assert.equal(inferEngineFromKeyPrefix('sk-ant-api03-123'), 'claude');
  assert.equal(inferEngineFromKeyPrefix('cfat_abcdef123'), 'cloudflare');

  const pool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AQ.Ab8RNFakeGeminiOne11111111',
    GEMINI_KEY_8: 'gsk_FakeGroqKeyInGeminiSlot888',
    GEMINI_KEY_9: 'sk-or-v1-FakeOpenRouterInSlot9',
    GEMINI_KEY_12: 'AIzaGeminiSlotTwelveSecret121212',
    OPENAI_KEY_8: 'sk-proj-openai-slot-eight-88888',
    CLAUDE_KEY_8: 'sk-ant-claude-slot-eight-888888',
  });

  const snapshot = pool.getStatusSnapshot();
  assert.equal(snapshot.length, 28);
  assert.equal(snapshot.find((s) => s.slotId === 'GEMINI_KEY_8')?.detectedEngine, 'groq');
  assert.equal(snapshot.find((s) => s.slotId === 'GEMINI_KEY_9')?.detectedEngine, 'openrouter');

  const picked: string[] = [];
  for (let i = 0; i < 3; i++) {
    const geminiRes = await pool.executeWithRotation({
      provider: 'gemini',
      runner: async ({ slotId }) => slotId,
    });
    picked.push(geminiRes.slotId);
  }
  assert.deepEqual(picked, ['GEMINI_KEY_1', 'GEMINI_KEY_12', 'GEMINI_KEY_1']);
});

test('buildFaseFCatalogPlan maps missing Fase F chapters per book, targets Bab 9 Buku 3, and supports all-45 batch runs', () => {
  const existingBuku3Bab1To8 = TJKT_FASE_F_CATALOG.filter(
    (c) => c.bookNumber === 3 && c.chapterNumber <= 8
  ).map((c) => buildStarterPostFromCatalogItem(c));

  const restBuku3 = buildFaseFCatalogPlan(
    'Buatkan semua bab yang belum dibuat di Buku 3 Fase F',
    existingBuku3Bab1To8
  );
  assert.ok(restBuku3);
  assert.equal(restBuku3.tasks.length, 1);
  assert.equal(restBuku3.tasks[0].catalogId, 'fase-f-b3-bab-9');
  assert.equal(restBuku3.tasks[0].action, 'generate_fase_f_chapter');

  const explicitBab9 = buildFaseFCatalogPlan(
    'Perbaiki Bab 9 Buku 3 yang kemarin error JSON',
    [...existingBuku3Bab1To8, buildStarterPostFromCatalogItem(TJKT_FASE_F_CATALOG.find((c) => c.id === 'fase-f-b3-bab-9')!)]
  );
  assert.ok(explicitBab9);
  assert.equal(explicitBab9.tasks.length, 1);
  assert.equal(explicitBab9.tasks[0].catalogId, 'fase-f-b3-bab-9');

  const fullBatchBuku1To5 = buildFaseFCatalogPlan('Lengkapi semua sisa bab Fase F dari Buku 1 sampai 5', []);
  assert.ok(fullBatchBuku1To5);
  assert.equal(fullBatchBuku1To5.tasks.length, 45);

  const kkaFullBook = buildFaseFCatalogPlan(
    'Kerjakan seluruh 14 bab Buku KKA Fase F - TKJ melewati 5-Gate Pipeline',
    []
  );
  assert.ok(kkaFullBook);
  assert.equal(kkaFullBook.tasks.length, 14);
  assert.equal(kkaFullBook.tasks[0].catalogId, 'fase-f-b6-bab-1');
  assert.equal(kkaFullBook.tasks[13].catalogId, 'fase-f-b6-bab-14');

  const kkaRange = buildFaseFCatalogPlan('Buatkan Bab 11 sampai 14 Buku 6 KKA Fase F', []);
  assert.ok(kkaRange);
  assert.deepEqual(
    kkaRange.tasks.map((t) => t.catalogId),
    ['fase-f-b6-bab-11', 'fase-f-b6-bab-12', 'fase-f-b6-bab-13', 'fase-f-b6-bab-14']
  );

  const fullBatchAll6 = buildFaseFCatalogPlan('Lengkapi semua sisa bab Fase F dari Buku 1 sampai 6', []);
  assert.ok(fullBatchAll6);
  assert.equal(fullBatchAll6.tasks.length, 59);

  const dasarTjktBook7 = buildFaseFCatalogPlan(
    'Kerjakan seluruh 7 bab yang belum dibuat di Buku 7 (Buku Dasar-Dasar TJKT Fase E - Kelas X Kurikulum Merdeka)',
    []
  );
  assert.ok(dasarTjktBook7);
  assert.equal(dasarTjktBook7.tasks.length, 7);
  assert.equal(dasarTjktBook7.tasks[0].catalogId, 'fase-e-b7-bab-1');
  assert.equal(dasarTjktBook7.tasks[6].catalogId, 'fase-e-b7-bab-7');

  const existingKelasXAudit = buildFaseFCatalogPlan(
    'Audit semua bab kelas X yang skornya di bawah 90',
    []
  );
  assert.equal(existingKelasXAudit, null);

  const kkaUmumBook8 = buildFaseFCatalogPlan(
    'Kerjakan seluruh 6 bab yang belum dibuat di Buku 8 (Buku KKA Fase F - Versi Umum SMA/MA/SMK/MAK)',
    []
  );
  assert.ok(kkaUmumBook8);
  assert.equal(kkaUmumBook8.tasks.length, 6);
  assert.equal(kkaUmumBook8.tasks[0].catalogId, 'fase-f-b8-bab-1');
  assert.equal(kkaUmumBook8.tasks[5].catalogId, 'fase-f-b8-bab-6');
});

test('AiKeyPoolManager.getWorkforceRosterSnapshot computes hadir/cooldown/offline counts and assigns 4 divisions with cross-model auditor', () => {
  const pool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AIzaGeminiWriterSlot11111111',
    OPENAI_KEY_5: 'gsk_GroqVisualSlot5555555555',
    OPENAI_KEY_6: 'sk-or-v1-OpenRouterSoal666666',
    CLAUDE_KEY_1: 'cohere-fake-or-key777777777',
    OPENAI_KEY_1: 'sk-proj-disabled-key11111111',
  });

  pool.markSlotFailure('OPENAI_KEY_1', 429, 'Rate limit exceeded per minute');
  pool.markSlotFailure('CLAUDE_KEY_1', 401, 'Invalid API key');

  const roster = pool.getWorkforceRosterSnapshot();
  assert.equal(roster.totalConfigured, 5);
  assert.equal(roster.hadirCount, 3);
  assert.equal(roster.cooldownCount, 1);
  assert.equal(roster.offlineCount, 1);
  assert.equal(roster.divisions.length, 4);

  const materiDiv = roster.divisions.find((d) => d.divisionId === 'materi_seo');
  const auditorDiv = roster.divisions.find((d) => d.divisionId === 'qa_auditor');
  assert.ok(materiDiv && materiDiv.assignedSlots.length >= 1);
  assert.ok(auditorDiv && auditorDiv.assignedSlots.length >= 1);
  assert.notEqual(
    materiDiv.assignedSlots[0].engine,
    auditorDiv.assignedSlots[0].engine
  );
});

test('AiKeyPoolManager smart-skips 402 no-credits, 404 missing-model, and enters cooldown after 2 consecutive parse/empty failures', () => {
  const pool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AIzaGeminiActiveKey1111111111',
    OPENAI_KEY_1: 'sk-proj-NoCreditsKey111111111',
    OPENAI_KEY_2: 'sk-proj-MissingModelKey222222',
    OPENAI_KEY_5: 'gsk_GroqFlakyJsonKey555555555',
  });

  // 1) 402 billing / no credits triggers cooldown
  pool.markSlotFailure('OPENAI_KEY_1', 402, 'Insufficient credit balance / no credits left');
  // 2) 404 model does not exist marks slot invalid (offline)
  pool.markSlotFailure('OPENAI_KEY_2', 404, 'Model does not exist or decommissioned');
  // 3) Consecutive empty/parse failure: 1st keeps hadir, 2nd triggers cooldown; markSlotSuccess resets
  const firstEntered = pool.markSlotParseOrEmptyFailure('OPENAI_KEY_5', 'Respons kosong dari model');
  assert.equal(firstEntered, false);
  const midSnap = pool.getStatusSnapshot();
  assert.equal(midSnap.find((s) => s.slotId === 'OPENAI_KEY_5')?.attendanceStatus, 'hadir');

  const secondEntered = pool.markSlotParseOrEmptyFailure('OPENAI_KEY_5', 'Format JSON terpotong');
  assert.equal(secondEntered, true);

  const snap = pool.getStatusSnapshot();
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_1')?.status, 'quota_limited');
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_1')?.attendanceStatus, 'cooldown');
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_2')?.status, 'invalid');
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_2')?.attendanceStatus, 'offline');
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_5')?.status, 'quota_limited');
  assert.equal(snap.find((s) => s.slotId === 'OPENAI_KEY_5')?.attendanceStatus, 'cooldown');

  pool.markSlotSuccess('OPENAI_KEY_5', 180, { engine: 'groq', model: 'llama-3.3-70b-versatile' });
  const recovered = pool.getStatusSnapshot();
  assert.equal(recovered.find((s) => s.slotId === 'OPENAI_KEY_5')?.attendanceStatus, 'hadir');
});

test('AiKeyPoolManager short-circuits model-wide 503 high demand after 2 slots without marking keys offline and detects non-Gemini fallback slots', async () => {
  assert.equal(
    isModelWideHighDemandError(
      503,
      '{"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary."}}'
    ),
    true
  );
  assert.equal(isModelWideHighDemandError(429, 'RESOURCE_EXHAUSTED'), false);
  assert.equal(isModelWideHighDemandError(401, 'Invalid API key'), false);

  const geminiOnlyPool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AIzaGeminiHighDemandSlot111111',
    GEMINI_KEY_2: 'AIzaGeminiHighDemandSlot222222',
    GEMINI_KEY_3: 'AIzaGeminiHighDemandSlot333333',
    GEMINI_KEY_4: 'AIzaGeminiHighDemandSlot444444',
  });
  assert.equal(geminiOnlyPool.hasConfiguredNonGeminiSlot(), false);

  const attemptedSlots: string[] = [];
  await assert.rejects(
    () =>
      geminiOnlyPool.executeWithRotation({
        provider: 'gemini',
        runner: async ({ slotId }) => {
          attemptedSlots.push(slotId);
          throw new ProviderApiError({
            provider: 'gemini',
            slotId,
            status: 503,
            message:
              '{"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary."}}',
            retryable: true,
          });
        },
      }),
    /high demand/i
  );

  // Should stop after 2 slots rather than hammering all 4 keys on the same overloaded model
  assert.equal(attemptedSlots.length, 2);

  // Keys must remain healthy ('configured' / 'hadir'), not marked invalid or quota_limited
  const snap = geminiOnlyPool.getStatusSnapshot();
  for (const id of ['GEMINI_KEY_1', 'GEMINI_KEY_2', 'GEMINI_KEY_3', 'GEMINI_KEY_4']) {
    const slot = snap.find((s) => s.slotId === id);
    assert.equal(slot?.status, 'configured');
    assert.equal(slot?.attendanceStatus, 'hadir');
  }

  const mixedPool = new AiKeyPoolManager({
    GEMINI_KEY_1: 'AIzaGeminiMixedSlot11111111111',
    OPENAI_KEY_1: 'gsk_GroqFallbackSlot1111111111',
  });
  assert.equal(mixedPool.hasConfiguredNonGeminiSlot(), true);
});


