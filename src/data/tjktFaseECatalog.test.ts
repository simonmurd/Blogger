import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FASE_E_BAB_1_7_REFERENCE_POSTS,
  INITIAL_ERLANGGA_POSTS,
} from './erlanggaInitialPosts.ts';
import {
  TJKT_FASE_E_BAB_1_7_CATALOG,
  TJKT_FASE_E_PILLARS,
  auditFaseEBab1To7,
  mergeFaseEChapterNonDestructive,
} from './tjktFaseECatalog.ts';
import {
  buildProBloggerAuditReport,
  countPostWords,
  evaluateFiveGateQc,
} from '../utils/cmsQaAudit.ts';
import { buildFaseEBab1To7QueuePayloads } from '../../server/agentQueueEngine.ts';
import type { ErlanggaCmsPost } from '../types/erlanggaCms.ts';

test('Dasar-Dasar TJKT Fase E Bab 1-7 reference posts all achieve 100/100 and exact 5-Gate standards', () => {
  assert.equal(TJKT_FASE_E_PILLARS.length, 7);
  assert.equal(TJKT_FASE_E_BAB_1_7_CATALOG.length, 7);
  assert.equal(FASE_E_BAB_1_7_REFERENCE_POSTS.length, 7);

  for (const post of FASE_E_BAB_1_7_REFERENCE_POSTS) {
    const words = countPostWords(post);
    const fg = evaluateFiveGateQc(post);
    const pro = buildProBloggerAuditReport(post);
    const allHtml = post.sub_bab.map((s) => s.uraian_html).join('\n');
    const pg = post.ulangan_akhir.pilihan_ganda;

    assert.ok(
      words >= 1500 && words <= 2500,
      `${post.id} word count ${words} should be within 1500-2500`
    );
    assert.ok(
      post.sub_bab.length >= 3 && post.sub_bab.length <= 5,
      `${post.id} sub-bab count should be 3-5`
    );
    assert.match(allHtml, /<table\b[\s\S]*?<tr\b/i, `${post.id} should contain <table>`);
    assert.match(allHtml, /<pre\b[^>]*>[\s\S]*?<code\b/i, `${post.id} should contain <pre><code>`);

    const validSvgs = post.visual_assets.filter(
      (v) =>
        v.type === 'SVG' &&
        typeof v.svg_code === 'string' &&
        /<svg\b/i.test(v.svg_code) &&
        /\bviewBox\s*=\s*["'][^"']+["']/i.test(v.svg_code)
    );
    assert.ok(validSvgs.length >= 2, `${post.id} should have >= 2 valid responsive SVG diagrams`);

    // Exact 15 PG cognitive level distribution: 5 C1-C2, 6 C3-C4, 4 C5
    assert.equal(pg.length, 15, `${post.id} must have 15 PG`);
    const c12 = pg.filter((q) => /\[C[12]\]/.test(q.pertanyaan)).length;
    const c34 = pg.filter((q) => /\[C[34]\]/.test(q.pertanyaan)).length;
    const c5 = pg.filter((q) => /\[C5\]/.test(q.pertanyaan)).length;
    assert.equal(c12, 5, `${post.id} must have 5 C1-C2 PG`);
    assert.equal(c34, 6, `${post.id} must have 6 C3-C4 PG`);
    assert.equal(c5, 4, `${post.id} must have 4 C5 PG`);

    assert.ok(post.ulangan_akhir.esai.length >= 5, `${post.id} should have >= 5 esai`);
    assert.ok(
      (post.ulangan_akhir.praktik_detail?.length || 0) >= 2,
      `${post.id} should have >= 2 praktik_detail`
    );
    assert.equal(fg.totalScore, 100, `${post.id} Five-Gate QC score must be 100`);
    assert.equal(pro.publicationScore, 100, `${post.id} Pro Blogger audit score must be 100`);
  }
});

test('auditFaseEBab1To7 verifies 7/7 chapters tuntas, 7/7 pillars tercakup, and preserves Bab 8-11 intact', () => {
  const audit = auditFaseEBab1To7(INITIAL_ERLANGGA_POSTS);
  assert.equal(audit.totalTarget, 7);
  assert.equal(audit.tuntas100Count, 7);
  assert.equal(audit.needsUpgradeCount, 0);
  assert.equal(audit.missingCount, 0);
  assert.equal(audit.coveredPillarsCount, 7);
  assert.equal(audit.totalPillars, 7);
  assert.equal(audit.preservedExtraFaseECount, 4);
  for (const p of audit.pillarReports) {
    assert.equal(p.status, 'tercakup', `Pillar ${p.pillar.id} should be tercakup`);
  }
});

test('mergeFaseEChapterNonDestructive preserves Blogger ID/URL, legacy metadata, and skips 100/100 chapters', () => {
  const refBab1 = FASE_E_BAB_1_7_REFERENCE_POSTS[0];

  // 1. Existing already 100/100 chapter -> skipped without overwrite
  const skipResult = mergeFaseEChapterNonDestructive(refBab1, refBab1);
  assert.equal(skipResult.changed, false);
  assert.equal(skipResult.post.id, refBab1.id);

  // 2. Existing Blogger-synced < 100 chapter -> upgraded non-destructively with ID/URL preserved
  const legacySyncedLowPost: ErlanggaCmsPost = {
    ...refBab1,
    blogger_post_id: '987654321012345',
    blogger_url: 'https://www.simonmurd.com/2024/08/bab-1-k3lh-tjkt.html',
    status: 'published',
    sub_bab: refBab1.sub_bab.slice(0, 2),
    ulangan_akhir: {
      ...refBab1.ulangan_akhir,
      pilihan_ganda: refBab1.ulangan_akhir.pilihan_ganda.slice(0, 5),
    },
    meta: {
      ...refBab1.meta,
      labels: ['Label Khusus Lama'],
      legacy_published_at: '2024-08-12T07:00:00Z',
    },
  };

  const merged = mergeFaseEChapterNonDestructive(legacySyncedLowPost, refBab1);
  assert.equal(merged.changed, true);
  assert.equal(merged.post.blogger_post_id, '987654321012345');
  assert.equal(merged.post.blogger_url, 'https://www.simonmurd.com/2024/08/bab-1-k3lh-tjkt.html');
  assert.equal(merged.post.status, 'needs_sync');
  assert.equal(merged.post.meta.legacy_published_at, '2024-08-12T07:00:00Z');
  assert.ok(merged.post.meta.labels.includes('Label Khusus Lama'));
  assert.equal(merged.post.last_audit_score, 100);
});

test('buildFaseEBab1To7QueuePayloads skips 100/100 chapters and queues incomplete ones sequentially Bab 1 -> Bab 7', () => {
  // When all 7 are already 100/100, queue should be empty
  const noneNeeded = buildFaseEBab1To7QueuePayloads(INITIAL_ERLANGGA_POSTS);
  assert.equal(noneNeeded.length, 0);

  // Degrade Bab 2 and Bab 5 -> should queue Bab 2 first, then Bab 5
  const degraded = INITIAL_ERLANGGA_POSTS.map((p) =>
    p.id === 'bab-2-perakitan-komputer-x-tjkt' || p.id === 'bab-5-ip-address-subnetting-x-tjkt'
      ? {
          ...p,
          ulangan_akhir: {
            ...p.ulangan_akhir,
            pilihan_ganda: p.ulangan_akhir.pilihan_ganda.slice(0, 8),
          },
        }
      : p
  );

  const jobs = buildFaseEBab1To7QueuePayloads(degraded);
  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].chapterId, 'bab-2-perakitan-komputer-x-tjkt');
  assert.equal(jobs[1].chapterId, 'bab-5-ip-address-subnetting-x-tjkt');
  assert.ok(jobs[0].priority < jobs[1].priority);
  assert.equal(jobs[0].taskType, 'upgrade_100');
});
