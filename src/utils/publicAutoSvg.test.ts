import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import {
  isAllowedBloggerCorsOrigin,
  canonicalizeBloggerUrl,
  computeAutoSvgCacheKey,
  normalizeAutoSvgScope,
  loadAutoSvgCacheFromDisk,
  saveAutoSvgCacheToDisk,
  type AutoSvgCachedEntry,
} from './publicAutoSvg.ts';

test('isAllowedBloggerCorsOrigin allows simonmurd, blogspot, run.app, and localhost only', () => {
  assert.equal(isAllowedBloggerCorsOrigin('https://www.simonmurd.com'), true);
  assert.equal(isAllowedBloggerCorsOrigin('https://simonmurd.com'), true);
  assert.equal(isAllowedBloggerCorsOrigin('https://myblog.blogspot.com'), true);
  assert.equal(isAllowedBloggerCorsOrigin('https://myblog.blogspot.co.id'), true);
  assert.equal(isAllowedBloggerCorsOrigin('http://localhost:3000'), true);
  assert.equal(isAllowedBloggerCorsOrigin('https://ais-pre-abc.asia-northeast1.run.app'), true);
  assert.equal(isAllowedBloggerCorsOrigin('https://evil-site.com'), false);
  assert.equal(isAllowedBloggerCorsOrigin(undefined), false);
});

test('canonicalizeBloggerUrl strips mobile ?m=1 and tracking parameters consistently', () => {
  const desktop = canonicalizeBloggerUrl(
    'https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html'
  );
  const mobile = canonicalizeBloggerUrl(
    'https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html?m=1&utm_source=wa#section'
  );
  assert.equal(desktop, mobile);
  assert.equal(
    desktop,
    'https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html'
  );
});

test('computeAutoSvgCacheKey is deterministic and reacts to image list changes', () => {
  const k1 = computeAutoSvgCacheKey('https://www.simonmurd.com/a.html', 'replace-consolidated', ['img1.jpg', 'img2.jpg']);
  const k2 = computeAutoSvgCacheKey('https://www.simonmurd.com/a.html', 'replace-consolidated', ['img1.jpg', 'img2.jpg']);
  const k3 = computeAutoSvgCacheKey('https://www.simonmurd.com/a.html', 'replace-consolidated', ['img1.jpg', 'img3.jpg']);
  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
  assert.equal(normalizeAutoSvgScope('replace-one-to-one'), 'replace-one-to-one');
  assert.equal(normalizeAutoSvgScope('invalid'), 'replace-consolidated');
});

test('loadAutoSvgCacheFromDisk & saveAutoSvgCacheToDisk roundtrip persistently', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sm-autosvg-'));
  const filePath = path.join(tmpDir, 'cache.json');
  try {
    const map = new Map<string, AutoSvgCachedEntry>();
    const entry: AutoSvgCachedEntry = {
      cacheKey: 'abc123',
      postUrl: 'https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html',
      title: 'KJD - Prinsip K3LH',
      scope: 'replace-consolidated',
      removeHeroImage: true,
      detectedImageCount: 9,
      replacements: [
        {
          id: 'slot-1',
          placement: 'hero',
          sectionHeading: 'Pendahuluan',
          diagramTitle: 'Prinsip K3LH',
          diagramStyle: 'infographic',
          caption: 'Ilustrasi K3LH',
          replaceImageIndices: [1],
          insertAfterHint: '',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360"></svg>',
        },
      ],
      updatedAt: '2026-11-27T00:00:00.000Z',
    };
    map.set(entry.cacheKey, entry);

    await saveAutoSvgCacheToDisk(filePath, map);
    const reloaded = await loadAutoSvgCacheFromDisk(filePath);
    assert.equal(reloaded.size, 1);
    assert.equal(reloaded.get('abc123')?.title, 'KJD - Prinsip K3LH');
    assert.equal(reloaded.get('abc123')?.replacements.length, 1);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
