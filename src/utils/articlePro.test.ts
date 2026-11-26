import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingMinutes,
  buildArticleSummaryMeta,
  buildWhatsAppShareUrl,
  extractArticleTocFromTexts,
  parseInlineTokens,
  parseProseBlocks
} from './articlePro';

test('estimateReadingMinutes computes minimum 1 minute and scales at ~180 wpm', () => {
  assert.equal(estimateReadingMinutes(''), 1);
  assert.equal(estimateReadingMinutes('Pendahuluan materi jaringan'), 1);
  const longBody = Array.from({ length: 540 }, (_, i) => `kata${i}`).join(' ');
  assert.equal(estimateReadingMinutes(longBody), 3);
});

test('buildArticleSummaryMeta includes Live Sheets and Kegiatan badges when present', () => {
  const longBody = Array.from({ length: 360 }, () => 'mikrotik').join(' ');
  const meta = buildArticleSummaryMeta({
    text: longBody,
    activityCount: 6,
    hasSheetDeck: true
  });
  assert.equal(meta.readingMinutes, 2);
  assert.equal(meta.readingLabel, '2 menit baca');
  assert.deepEqual(meta.summaryBadges, ['Live Sheets', '6 Kegiatan']);
});

test('buildWhatsAppShareUrl encodes Indonesian title and canonical link cleanly', () => {
  const url = buildWhatsAppShareUrl(
    'Koding & AI (KKA) XI TJKT',
    'https://www.simonmurd.com/2026/07/kka-xi.html'
  );
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(url.includes('Koding'));
  assert.ok(url.includes('https%3A%2F%2Fwww.simonmurd.com%2F2026%2F07%2Fkka-xi.html'));
});

test('extractArticleTocFromTexts deduplicates headings and appends Sheets, Activities, and Code sections', () => {
  const toc = extractArticleTocFromTexts({
    headings: [
      { id: 'h1', text: 'Pendahuluan' },
      { id: 'h2', text: 'Pendahuluan' },
      { id: 'h3', text: 'Konfigurasi VLAN' }
    ],
    hasSheets: true,
    activityCount: 4,
    hasCode: true
  });
  assert.equal(toc.length, 5);
  assert.deepEqual(
    toc.map((t) => t.id),
    ['h1', 'h3', 'sm-sec-sheets', 'sm-sec-activities', 'sm-sec-code']
  );
});

test('parseProseBlocks and parseInlineTokens convert markdown bold, code, headings, and lists cleanly', () => {
  const inline = parseInlineTokens('Gunakan **Data Live** dan `switchport mode trunk`.');
  assert.deepEqual(inline, [
    { kind: 'text', value: 'Gunakan ' },
    { kind: 'bold', value: 'Data Live' },
    { kind: 'text', value: ' dan ' },
    { kind: 'code', value: 'switchport mode trunk' },
    { kind: 'text', value: '.' }
  ]);

  const blocks = parseProseBlocks(
    'Paragraf **pembuka**.\n\n### Langkah CLI:\n1. Jalankan `enable`\n2. Jalankan `conf t`'
  );
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].kind, 'paragraph');
  assert.deepEqual(blocks[1], { kind: 'heading', id: 'sm-sec-h-1', text: 'Langkah CLI:' });
  assert.equal(blocks[2].kind, 'ol');
  if (blocks[2].kind === 'ol') {
    assert.equal(blocks[2].items.length, 2);
  }
});
