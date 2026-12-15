import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_CONNECTION_SETTINGS,
  isValidAppsScriptUrl,
  normalizeLoadedCmsPost,
  GOOGLE_APPS_SCRIPT_CODE_TEMPLATE,
} from './appsScriptSync';
import { runDeterministicErlanggaAudit } from './cmsQaAudit';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';

test('DEFAULT_CONNECTION_SETTINGS preserves OAuth Client ID, Blogger Blog ID, and 12 seeded chapters', () => {
  assert.equal(
    DEFAULT_CONNECTION_SETTINGS.oauthClientId,
    '778141104677-qitj9iphjblu6fcsk2siakmbm6d0co4u.apps.googleusercontent.com'
  );
  assert.equal(DEFAULT_CONNECTION_SETTINGS.bloggerBlogId, '216030142737289952');
  assert.equal(INITIAL_ERLANGGA_POSTS.length, 12);
});

test('isValidAppsScriptUrl accepts official HTTPS script.google.com URLs and rejects unsafe URLs', () => {
  assert.equal(isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycbx123/exec'), true);
  assert.equal(isValidAppsScriptUrl('http://script.google.com/macros/s/AKfycbx123/exec'), false);
  assert.equal(isValidAppsScriptUrl('https://evil.example.com/exec'), false);
  assert.equal(isValidAppsScriptUrl(''), false);
});

test('normalizeLoadedCmsPost gracefully fills missing rubric fields', () => {
  const normalized = normalizeLoadedCmsPost({
    id: 'bab-test',
    meta: { judul_bab: 'Uji Rubrik' },
    sub_bab: [{ judul_sub: 'Konsep Uji' }],
  });

  assert.ok(normalized);
  assert.equal(normalized.id, 'bab-test');
  assert.equal(normalized.status, 'draft');
  assert.equal(normalized.meta.judul_bab, 'Uji Rubrik');
  assert.equal(normalized.sub_bab.length, 1);
  assert.equal(normalized.sub_bab[0].kode_sub, 'A');
  assert.deepEqual(normalized.ulangan_akhir.pilihan_ganda, []);
});

test('GOOGLE_APPS_SCRIPT_CODE_TEMPLATE supports Simonmurd AI CMS actions and legacy sheet fallback', () => {
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /Simonmurd AI CMS/);
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /SimonmurdPosts/);
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /action === 'list'/);
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /action === 'save_post'/);
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /action === 'delete_post'/);
  assert.match(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE, /action === 'upload_image'/);
});

test('runDeterministicErlanggaAudit verifies complete initial post and flags missing Drive URL', () => {
  const fullReport = runDeterministicErlanggaAudit(INITIAL_ERLANGGA_POSTS[0]);
  assert.ok(fullReport.totalRubrics >= 6);
  assert.equal(fullReport.completedRubrics, fullReport.totalRubrics);

  const missingDrivePost = structuredClone(INITIAL_ERLANGGA_POSTS[0]);
  missingDrivePost.visual_assets.push({
    id: 'vis-pending',
    placement: 'inline',
    target_sub_kode: missingDrivePost.sub_bab[0].kode_sub,
    type: 'RASTER_DRIVE',
    judul: 'Gambar Belum Upload',
    caption: 'Keterangan gambar',
    token_cost: 1,
  });
  const pendingReport = runDeterministicErlanggaAudit(missingDrivePost);
  assert.ok(pendingReport.notes.some((n) => n.severity === 'critical' && /Google Drive/i.test(n.message)));
});
