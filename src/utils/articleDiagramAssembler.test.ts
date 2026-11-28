import test from 'node:test';
import assert from 'node:assert/strict';
import {
  stripHtmlToTheoryText,
  assembleArticleWithDiagrams,
} from './articleDiagramAssembler.ts';

const SAMPLE_SVG = '<svg viewBox="0 0 800 360"><rect x="10" y="10" width="120" height="60" fill="var(--cov-card)"/><text x="20" y="40" fill="var(--cov-text)">Test</text></svg>';

test('stripHtmlToTheoryText extracts readable text from Blogger HTML while stripping scripts', () => {
  const html = [
    '<script>evil()</script>',
    '<h2>Pengenalan VLAN</h2>',
    '<p>VLAN membagi jaringan fisik menjadi beberapa broadcast domain.</p>',
    '<p>Port Trunk memakai standar IEEE 802.1Q.</p>',
  ].join('\n');

  const text = stripHtmlToTheoryText(html);
  assert.ok(!text.includes('evil()'));
  assert.ok(text.includes('Pengenalan VLAN'));
  assert.ok(text.includes('IEEE 802.1Q'));
});

test('assembleArticleWithDiagrams places hero on top and inserts inline diagram after matching hint in plain text', () => {
  const article = [
    'PENDAHULUAN',
    '',
    'VLAN adalah teknologi switching Layer 2 yang memisahkan broadcast domain pada satu switch fisik.',
    '',
    'TRUNKING 802.1Q',
    '',
    'Port trunk memungkinkan banyak lalu lintas VLAN melewati satu kabel antar switch dengan tag ID.',
  ].join('\n');

  const assembled = assembleArticleWithDiagrams(article, [
    {
      placement: 'hero',
      title: 'Cover Arsitektur VLAN',
      svg: SAMPLE_SVG,
    },
    {
      placement: 'inline',
      title: 'Mekanisme Trunk 802.1Q',
      caption: 'Tagging frame antar switch.',
      svg: SAMPLE_SVG,
      sectionHeading: 'TRUNKING 802.1Q',
      insertAfterHint: 'melewati satu kabel antar switch dengan tag ID',
    },
  ]);

  const heroIdx = assembled.indexOf('data-sm-role="hero"');
  const introIdx = assembled.indexOf('<h3>PENDAHULUAN</h3>');
  const trunkTextIdx = assembled.indexOf('melewati satu kabel antar switch dengan tag ID');
  const inlineIdx = assembled.indexOf('data-sm-role="inline"');

  assert.ok(heroIdx !== -1 && heroIdx < introIdx);
  assert.ok(inlineIdx > trunkTextIdx);
  assert.ok(assembled.includes('<figcaption class="sm-ai-caption">Tagging frame antar switch.</figcaption>'));
});

test('assembleArticleWithDiagrams preserves existing Blogger HTML tags and inserts inline diagram cleanly', () => {
  const html = [
    '<p>Paragraf pembuka materi routing dinamis OSPF.</p>',
    '<h3>Cara Kerja LSA</h3>',
    '<p>Setiap router OSPF bertukar paket Hello dan membangun tabel topologi LSDB.</p>',
    '<p>Algoritma Dijkstra menghitung jalur terpendek menuju tujuan.</p>',
  ].join('\n');

  const assembled = assembleArticleWithDiagrams(html, [
    {
      placement: 'inline',
      title: 'Alur LSDB OSPF',
      caption: 'Proses pembentukan topologi OSPF.',
      svg: SAMPLE_SVG,
      insertAfterHint: 'membangun tabel topologi LSDB',
    },
  ]);

  const lsdbIdx = assembled.indexOf('membangun tabel topologi LSDB');
  const inlineIdx = assembled.indexOf('<figure class="sm-ai-diagram"');
  const dijkstraIdx = assembled.indexOf('Algoritma Dijkstra');

  assert.ok(lsdbIdx < inlineIdx);
  assert.ok(inlineIdx < dijkstraIdx);
});

test('extractImageBlocksFromHtml detects Blogger separator wrappers and assembleArticleWithDiagrams replaces them in-place', async () => {
  const { extractImageBlocksFromHtml } = await import('./articleDiagramAssembler.ts');
  const bloggerHtml = [
    '<h3>D. Simbol dan Tanda Bahaya</h3>',
    '<div class="separator" style="clear: both;"><a href="https://blogger.googleusercontent.com/a.jpg"><img src="https://blogger.googleusercontent.com/img1.jpg" alt="Larangan"/></a></div>',
    '<p>1. Tanda larangan masuk area bertegangan tinggi.</p>',
    '<div class="separator" style="clear: both;"><a href="https://blogger.googleusercontent.com/b.jpg"><img src="https://blogger.googleusercontent.com/img2.jpg" alt="APAR"/></a></div>',
    '<p>2. Area wajib menggunakan safety boot dan pelindung diri.</p>',
  ].join('\n');

  const imgs = extractImageBlocksFromHtml(bloggerHtml);
  assert.equal(imgs.length, 2);
  assert.equal(imgs[0].nearestHeading, 'D. Simbol dan Tanda Bahaya');
  assert.ok(imgs[0].outerHtml.includes('class="separator"'));

  const replaced = assembleArticleWithDiagrams(bloggerHtml, [
    {
      placement: 'inline',
      title: 'Simbol Bahaya & Wajib APD K3LH',
      caption: 'Visualisasi simbol larangan dan imbauan K3LH.',
      svg: SAMPLE_SVG,
      replaceImageIndices: [1, 2],
    },
  ]);

  assert.ok(!replaced.includes('<img'));
  assert.ok(replaced.includes('<figure class="sm-ai-diagram" data-sm-role="inline"'));
  assert.ok(replaced.includes('1. Tanda larangan masuk area bertegangan tinggi.'));
  assert.ok(replaced.includes('2. Area wajib menggunakan safety boot dan pelindung diri.'));
});
